import { getCollection, type CollectionEntry } from 'astro:content';

export type Post = CollectionEntry<'posts'>;
const showDrafts = import.meta.env.DEV || process.env.SHOW_DRAFTS === '1';

/** Posts are named YYYY-MM-DD-slug.md. The name sets both the date and the URL. */
export function parseId(id: string) {
  const m = /^(\d{4})-(\d{2})-(\d{2})-([a-z0-9-]+)$/.exec(id);
  const date = m && new Date(`${m[1]}-${m[2]}-${m[3]}T12:00:00Z`);
  if (!m || !date || date.toISOString().slice(0, 10) !== id.slice(0, 10))
    throw new Error(`Post file must be named YYYY-MM-DD-slug.md, got "${id}.md"`);
  return { date, path: `${m[1]}/${m[2]}/${m[3]}/${m[4]}` };
}

export const postUrl = (p: Post) => `/${parseId(p.id).path}/`;
export const postDate = (p: Post) => parseId(p.id).date;

/** Newest first. Drafts only show in `npm run dev` and `npm run drafts`. */
export async function getPosts() {
  const posts = await getCollection('posts', (p) => showDrafts || !p.data.draft);
  return posts.sort((a, b) => b.id.localeCompare(a.id));
}

export const isProject = (p: Post) => p.data.tags.includes('project');

export const formatDate = (d: Date) =>
  d.toLocaleDateString('en-US', { year: 'numeric', month: 'long', day: 'numeric', timeZone: 'UTC' });
