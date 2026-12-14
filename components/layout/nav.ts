export const navItems = [
  {key: 'home', href: '/'},
  {key: 'plans', href: '/formules'},
  {key: 'spaces', href: '/espaces'},
  {key: 'booking', href: '/reservation'},
  {key: 'shop', href: '/boutique'},
  {key: 'challenges', href: '/challenges'},
  {key: 'coaches', href: '/coachs'},
  {key: 'contact', href: '/contact'}
] as const;

export type NavKey = (typeof navItems)[number]['key'];
