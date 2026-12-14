export function pageAlternates(locale: string, path: string) {
  return {
    canonical: `/${locale}${path}`,
    languages: {
      fr: `/fr${path}`,
      ar: `/ar${path}`
    }
  };
}
