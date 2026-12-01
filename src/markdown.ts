/**
 * Tiny Markdown → DOM renderer for project texts. Supports paragraphs,
 * `### headings`, `- lists`, `1. lists`, **bold**, *italic* and [links](https://…).
 * Builds nodes with textContent only (never innerHTML), and only allows http(s) links.
 */
function inline(text: string): Node[] {
  const out: Node[] = [];
  const re = /\*\*(.+?)\*\*|\*(.+?)\*|\[([^\]]+)\]\(([^)\s]+)\)/g;
  let last = 0;
  for (let m: RegExpExecArray | null; (m = re.exec(text)); ) {
    if (m.index > last) out.push(document.createTextNode(text.slice(last, m.index)));
    if (m[1] !== undefined) {
      const b = document.createElement('strong');
      b.append(...inline(m[1]));
      out.push(b);
    } else if (m[2] !== undefined) {
      const i = document.createElement('em');
      i.append(...inline(m[2]));
      out.push(i);
    } else {
      const href = m[4];
      if (/^https?:\/\//i.test(href)) {
        const a = document.createElement('a');
        a.href = href;
        a.target = '_blank';
        a.rel = 'noopener';
        a.textContent = m[3];
        out.push(a);
      } else out.push(document.createTextNode(m[3]));
    }
    last = re.lastIndex;
  }
  if (last < text.length) out.push(document.createTextNode(text.slice(last)));
  return out;
}

export function renderMarkdown(src: string): DocumentFragment {
  const frag = document.createDocumentFragment();
  let list: HTMLElement | null = null;
  for (const raw of src.split('\n')) {
    const line = raw.trim();
    const item = line.match(/^(-|\*|\d+\.)\s+(.*)$/);
    if (item) {
      const tag = /\d/.test(item[1]) ? 'ol' : 'ul';
      if (!list || list.tagName.toLowerCase() !== tag) {
        list = document.createElement(tag);
        frag.append(list);
      }
      const li = document.createElement('li');
      li.append(...inline(item[2]));
      list.append(li);
      continue;
    }
    list = null;
    if (!line) continue;
    const h = line.match(/^#{1,6}\s+(.*)$/);
    const el = document.createElement(h ? 'h4' : 'p');
    el.append(...inline(h ? h[1] : line));
    frag.append(el);
  }
  return frag;
}
