import rss from '@astrojs/rss';
import type { APIContext } from 'astro';
import MarkdownIt from 'markdown-it';
import sanitizeHtml from 'sanitize-html';
import { getPosts, postDate, postUrl } from './content';

const md = new MarkdownIt({ html: true, linkify: true });

/** Full-text feed of the 20 newest posts, with links made absolute for feed readers. */
export async function feed(context: APIContext) {
  const site = context.site!;
  const abs = (url: string) => (url.startsWith('/') ? new URL(url, site).href : url);
  const posts = (await getPosts()).slice(0, 20);
  return rss({
    title: 'Adam Boeglin',
    description: 'Posts by Adam Boeglin about the things he builds.',
    site,
    customData: '<language>en-us</language>',
    items: posts.map((p) => ({
      title: p.data.title,
      description: p.data.description,
      pubDate: postDate(p),
      link: postUrl(p),
      content: sanitizeHtml(md.render(`${p.body ?? ''}\n\n${p.data.links.map((l) => `- [${l.label}](${l.url})`).join('\n')}`), {
        allowedTags: sanitizeHtml.defaults.allowedTags.concat(['img']),
        // Images in src/assets have no fixed URL here, so leave them out.
        exclusiveFilter: (f) => f.tag === 'img' && !/^https?:/.test(f.attribs.src ?? ''),
        transformTags: {
          a: (tagName, attribs) => ({ tagName, attribs: { ...attribs, href: abs(attribs.href ?? '') } }),
          img: (tagName, attribs) => ({ tagName, attribs: { ...attribs, src: abs(attribs.src ?? '') } }),
        },
      }),
    })),
  });
}
