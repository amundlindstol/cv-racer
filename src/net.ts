/**
 * Serverless peer-to-peer multiplayer over WebRTC data channels.
 *
 * There is no backend: players swap two short text codes (an invite and an
 * answer) by any channel they like (chat, mail…), and the browsers connect
 * directly. The host can invite several guests; the host relays each guest's
 * state to the others, so everyone sees everyone (star topology).
 *
 * Only public STUN servers are used, to find each browser's public address.
 */

/** What every player broadcasts, ~15 times a second. */
export interface CarState {
  /** Sender id (random per page load). */
  id: string;
  x: number;
  z: number;
  /** Heading in radians (rotation around Y). */
  r: number;
  /** Front wheel steering angle in radians. */
  w: number;
  /** Drifting right now. */
  d: boolean;
  /** Model key, e.g. "car/sedan". */
  c: string;
}

type Wire = { t: 's'; s: CarState } | { t: 'bye'; id: string };

const ICE: RTCConfiguration = {
  iceServers: [{ urls: ['stun:stun.l.google.com:19302', 'stun:stun1.l.google.com:19302'] }],
};

/** Short codes: deflate + base64url when the browser supports it. */
async function pack(desc: RTCSessionDescriptionInit): Promise<string> {
  const json = JSON.stringify({ t: desc.type, s: desc.sdp });
  const bytes = new TextEncoder().encode(json);
  if (typeof CompressionStream !== 'undefined') {
    const stream = new Blob([bytes]).stream().pipeThrough(new CompressionStream('deflate-raw'));
    const out = new Uint8Array(await new Response(stream).arrayBuffer());
    return 'z' + toB64(out);
  }
  return 'r' + toB64(bytes);
}

async function unpack(code: string): Promise<RTCSessionDescriptionInit> {
  const clean = code.replace(/\s+/g, '');
  const kind = clean[0];
  const bytes = fromB64(clean.slice(1));
  let json: string;
  if (kind === 'z') {
    const stream = new Blob([bytes as BlobPart]).stream().pipeThrough(new DecompressionStream('deflate-raw'));
    json = await new Response(stream).text();
  } else if (kind === 'r') {
    json = new TextDecoder().decode(bytes);
  } else {
    throw new Error('bad code');
  }
  const v = JSON.parse(json) as { t?: unknown; s?: unknown };
  if ((v.t !== 'offer' && v.t !== 'answer') || typeof v.s !== 'string') throw new Error('bad code');
  return { type: v.t, sdp: v.s };
}

function toB64(b: Uint8Array) {
  let s = '';
  for (const x of b) s += String.fromCharCode(x);
  return btoa(s).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '');
}
function fromB64(s: string) {
  const p = s.replace(/-/g, '+').replace(/_/g, '/');
  const bin = atob(p + '='.repeat((4 - (p.length % 4)) % 4));
  return Uint8Array.from(bin, (c) => c.charCodeAt(0));
}

/** Wait until all ICE candidates are in the description (no trickle: the code must be complete). */
function gathered(pc: RTCPeerConnection, timeout = 4000): Promise<void> {
  if (pc.iceGatheringState === 'complete') return Promise.resolve();
  return new Promise((resolve) => {
    const done = () => {
      pc.removeEventListener('icegatheringstatechange', check);
      clearTimeout(timer);
      resolve();
    };
    const check = () => pc.iceGatheringState === 'complete' && done();
    const timer = setTimeout(done, timeout);
    pc.addEventListener('icegatheringstatechange', check);
  });
}

interface Link {
  pc: RTCPeerConnection;
  ch?: RTCDataChannel;
}

export class Multiplayer {
  readonly id = Math.random().toString(36).slice(2, 8);
  /** Called for every state received (own state is never echoed back). */
  onState?: (s: CarState) => void;
  /** A player left or timed out. */
  onLeave?: (id: string) => void;
  /** Connections changed: re-read `connected`. */
  onChange?: () => void;

  private links = new Set<Link>();
  /** A guest has exactly one link (to the host); the host has one per guest. */
  private isGuest = false;

  /** Number of open direct connections. */
  get connected() {
    let n = 0;
    for (const l of this.links) if (l.ch?.readyState === 'open') n++;
    return n;
  }

  private newLink(): Link {
    const link: Link = { pc: new RTCPeerConnection(ICE) };
    this.links.add(link);
    link.pc.addEventListener('connectionstatechange', () => {
      const st = link.pc.connectionState;
      if (st === 'failed' || st === 'closed' || st === 'disconnected') this.drop(link);
      else this.onChange?.();
    });
    return link;
  }

  private attach(link: Link, ch: RTCDataChannel) {
    link.ch = ch;
    ch.addEventListener('open', () => this.onChange?.());
    ch.addEventListener('close', () => this.drop(link));
    ch.addEventListener('message', (e) => {
      let m: Wire;
      try {
        m = JSON.parse(e.data as string) as Wire;
      } catch {
        return;
      }
      if (m.t === 's' && typeof m.s?.id === 'string' && m.s.id !== this.id) {
        this.onState?.(m.s);
        // The host forwards to everyone else.
        if (!this.isGuest) this.sendRaw(e.data as string, link);
      } else if (m.t === 'bye' && typeof m.id === 'string') {
        this.onLeave?.(m.id);
        if (!this.isGuest) this.sendRaw(e.data as string, link);
      }
    });
  }

  private drop(link: Link) {
    if (!this.links.delete(link)) return;
    try {
      link.pc.close();
    } catch {
      /* already closed */
    }
    this.onChange?.();
  }

  /** Host: make an invite code for one guest. Call `accept` with their answer. */
  async invite(): Promise<{ code: string; accept: (answer: string) => Promise<void>; cancel: () => void }> {
    if (this.isGuest) throw new Error('already a guest');
    const link = this.newLink();
    this.attach(link, link.pc.createDataChannel('car', { ordered: false, maxRetransmits: 0 }));
    await link.pc.setLocalDescription(await link.pc.createOffer());
    await gathered(link.pc);
    const code = await pack(link.pc.localDescription!);
    return {
      code,
      accept: async (answer) => {
        const d = await unpack(answer);
        if (d.type !== 'answer') throw new Error('bad code');
        await link.pc.setRemoteDescription(d);
      },
      cancel: () => this.drop(link),
    };
  }

  /** Guest: turn the host's invite into an answer code to send back. */
  async join(invite: string): Promise<string> {
    const d = await unpack(invite);
    if (d.type !== 'offer') throw new Error('bad code');
    if (this.links.size > 0 && !this.isGuest) throw new Error('already hosting');
    this.leave();
    this.isGuest = true;
    const link = this.newLink();
    link.pc.addEventListener('datachannel', (e) => this.attach(link, e.channel));
    await link.pc.setRemoteDescription(d);
    await link.pc.setLocalDescription(await link.pc.createAnswer());
    await gathered(link.pc);
    return pack(link.pc.localDescription!);
  }

  private sendRaw(data: string, except?: Link) {
    for (const l of this.links) {
      if (l !== except && l.ch?.readyState === 'open') l.ch.send(data);
    }
  }

  /** Broadcast our state. Cheap no-op while nobody is connected. */
  send(s: Omit<CarState, 'id'>) {
    if (this.connected === 0) return;
    const r2 = (n: number, d: number) => Math.round(n * d) / d;
    const msg: Wire = {
      t: 's',
      s: { id: this.id, x: r2(s.x, 100), z: r2(s.z, 100), r: r2(s.r, 1000), w: r2(s.w, 100), d: s.d, c: s.c },
    };
    this.sendRaw(JSON.stringify(msg));
  }

  /** Disconnect from everyone. */
  leave() {
    if (this.connected > 0) this.sendRaw(JSON.stringify({ t: 'bye', id: this.id } satisfies Wire));
    for (const l of [...this.links]) this.drop(l);
    this.isGuest = false;
  }
}
