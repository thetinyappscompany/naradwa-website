// The site's menus. The header shows MAIN; the footer links every page here, so each one is
// reachable without scripts. Guides are reached from their own index.

export interface NavItem {
  label: string;
  path: string;
}

export const MAIN: NavItem[] = [
  { label: 'Problems we solve', path: '/problems/' },
  { label: 'How it works', path: '/how-it-works/' },
  { label: 'Pricing', path: '/pricing/' },
];

export const MORE: NavItem[] = [
  { label: 'Product', path: '/product/' },
  { label: 'Customer groups', path: '/whatsapp-group-management/' },
  { label: 'Integrations', path: '/integrations/' },
  { label: 'Guides', path: '/guides/' },
  { label: 'How we connect to WhatsApp', path: '/how-naradwa-connects/' },
  { label: 'About', path: '/about/' },
  { label: 'Contact', path: '/contact/' },
  { label: 'Privacy', path: '/privacy/' },
  { label: 'Terms', path: '/terms/' },
];

/** Shown only while site.show.industries is on. */
export const TRADES: NavItem[] = [
  { label: 'Distributors', path: '/for/distributors/' },
  { label: 'Service teams', path: '/for/service-teams/' },
  { label: 'CA firms', path: '/for/ca-firms/' },
  { label: 'Real estate', path: '/for/real-estate/' },
  { label: 'Logistics', path: '/for/logistics/' },
];

/** One entry per guide file in src/content/guides/ (tests/site/guides.test.ts checks the two match). */
export const GUIDES: NavItem[] = [
  { label: 'Many users on one number', path: '/guides/whatsapp-business-multiple-users/' },
  { label: 'More than 4 linked devices', path: '/guides/whatsapp-business-more-than-4-devices/' },
  { label: 'Which WhatsApp route fits', path: '/guides/whatsapp-app-vs-api-vs-shared-inbox/' },
  { label: 'Customer groups as a team', path: '/guides/manage-whatsapp-groups-as-a-team/' },
  { label: 'When an employee leaves', path: '/guides/employee-leaves-whatsapp-chats/' },
  { label: 'Why numbers get restricted', path: '/guides/why-whatsapp-restricts-numbers/' },
];
