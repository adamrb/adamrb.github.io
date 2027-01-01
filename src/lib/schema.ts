import { profiles } from '../data/profiles';

/** Structured data (schema.org JSON-LD) that tells search engines who the site and its posts belong to. */
const site = 'https://www.adamrb.com/';
const person = {
  '@type': 'Person',
  '@id': `${site}#adam`,
  name: 'Adam Boeglin',
  url: site,
  sameAs: profiles.map((p) => p.url),
};
const website = {
  '@type': 'WebSite',
  '@id': `${site}#website`,
  name: 'Adam Boeglin',
  alternateName: 'adamrb.com',
  url: site,
  publisher: { '@id': person['@id'] },
};

const graph = (...items: object[]) => ({ '@context': 'https://schema.org', '@graph': [person, website, ...items] });

export const siteSchema = () => graph();

export const aboutSchema = (url: string) =>
  graph({ '@type': 'ProfilePage', '@id': url, url, name: 'About Adam Boeglin', mainEntity: { '@id': person['@id'] } });

interface PostInfo { url: string; title: string; description: string; published: Date; updated?: Date; image?: string }
export const postSchema = (p: PostInfo) =>
  graph({
    '@type': 'BlogPosting',
    '@id': p.url,
    url: p.url,
    mainEntityOfPage: p.url,
    headline: p.title,
    description: p.description,
    datePublished: p.published.toISOString().slice(0, 10),
    dateModified: (p.updated ?? p.published).toISOString().slice(0, 10),
    ...(p.image && { image: p.image }),
    author: { '@id': person['@id'] },
    isPartOf: { '@id': website['@id'] },
  });
