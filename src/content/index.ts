import type { ProjectSource } from './types';

/**
 * Every file in ./projects is picked up automatically. To add a project, copy
 * one of them, change the slug + texts, and it shows up in the game.
 */
const files = import.meta.glob<{ default: ProjectSource }>('./projects/*.ts', { eager: true });

const PALETTE = ['#ff6b35', '#2ec4b6', '#ffbf00', '#e84855', '#5b8cff', '#9b5de5', '#00bb6e', '#f15bb5', '#ff9f1c'];

/** Newest first. */
export const PROJECTS: ProjectSource[] = Object.values(files)
  .map((m) => m.default)
  .sort((a, b) => b.from.localeCompare(a.from))
  .map((p, i) => ({ ...p, color: p.color ?? PALETTE[i % PALETTE.length] }));
