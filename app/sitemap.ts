import { site, notes, collections } from "./catalog";
export const dynamic = "force-static";
export default function sitemap() {
  return [
    { url: site + "/" },
    ...collections.map(c => ({ url: `${site}/collections/${c.slug}/` })),
    ...notes.map((n) => ({ url: `${site}/${n.slug}/` })),
  ];
}
