import { site, notes } from "./catalog";
export const dynamic = "force-static";
export default function sitemap() {
  return [
    { url: site + "/" },
    ...notes.map((n) => ({ url: `${site}/${n.slug}/` })),
  ];
}
