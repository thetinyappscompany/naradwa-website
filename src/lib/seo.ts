import { site } from '../site.config';
import { isPlaceholder } from './placeholders';

const BRAND = site.name;
const TITLE_MAX = 60;
const DESCRIPTION_MIN = 50;
const DESCRIPTION_MAX = 160;

/** The full `<title>`: adds " | NaradWa" unless the brand is already in it. Throws over 60 characters. */
export function pageTitle(t: string): string {
  const trimmed = t.trim();
  if (!trimmed) throw new Error('A page title cannot be empty.');
  const full = trimmed.includes(BRAND) ? trimmed : `${trimmed} | ${BRAND}`;
  if (full.length > TITLE_MAX) {
    throw new Error(`Title "${full}" is ${full.length} characters; the limit is ${TITLE_MAX}.`);
  }
  return full;
}

/** Throws unless the meta description is 50 to 160 characters long. */
export function checkDescription(d: string): string {
  const n = d.trim().length;
  if (n < DESCRIPTION_MIN || n > DESCRIPTION_MAX) {
    throw new Error(
      `Description is ${n} characters; it must be ${DESCRIPTION_MIN} to ${DESCRIPTION_MAX}: "${d}"`,
    );
  }
  return d;
}

/** The absolute address of a page path. Paths start and end with "/". */
export function canonical(path: string): string {
  if (!path.startsWith('/') || !path.endsWith('/')) {
    throw new Error(`Page path "${path}" must start and end with "/".`);
  }
  return new URL(path, site.url).href;
}

/** The share picture's file name for a page: "/" is "home", "/guides/x/" is "guides-x". */
export function ogName(path: string): string {
  const name = path.split('/').filter(Boolean).join('-');
  return name || 'home';
}

const HOME = canonical('/');

export function orgJsonLd(): object {
  return {
    '@context': 'https://schema.org',
    '@type': 'Organization',
    name: BRAND,
    url: HOME,
    parentOrganization: { '@type': 'Organization', name: site.company },
  };
}

export function websiteJsonLd(): object {
  return {
    '@context': 'https://schema.org',
    '@type': 'WebSite',
    name: BRAND,
    url: HOME,
    inLanguage: 'en-IN',
    publisher: { '@type': 'Organization', name: BRAND, url: HOME },
  };
}

/** The product as software. No offers and no rating: the site names no price and shows no review. */
export function softwareJsonLd(): object {
  return {
    '@context': 'https://schema.org',
    '@type': 'SoftwareApplication',
    name: BRAND,
    url: HOME,
    applicationCategory: 'BusinessApplication',
    operatingSystem: 'Web, Android, iOS',
  };
}

export function breadcrumbJsonLd(trail: { name: string; path: string }[]): object {
  return {
    '@context': 'https://schema.org',
    '@type': 'BreadcrumbList',
    itemListElement: trail.map((step, i) => ({
      '@type': 'ListItem',
      position: i + 1,
      name: step.name,
      item: canonical(step.path),
    })),
  };
}

/**
 * A guide as an Article: headline, dates, author and publisher. The author is the founder by
 * name; while that name is still a placeholder, the company stands as author, so "TODO:" never
 * reaches a search engine.
 */
export function articleJsonLd(g: { title: string; description: string; path: string; lastReviewed: Date }): object {
  const url = canonical(g.path);
  const company = { '@type': 'Organization', name: site.company };
  const founder = site.founder.name;
  return {
    '@context': 'https://schema.org',
    '@type': 'Article',
    headline: g.title,
    description: g.description,
    url,
    mainEntityOfPage: url,
    inLanguage: 'en-IN',
    dateModified: g.lastReviewed.toISOString().slice(0, 10),
    author: isPlaceholder(founder) ? company : { '@type': 'Person', name: founder, url: canonical('/about/') },
    publisher: company,
  };
}
