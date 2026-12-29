import Article, { articleMetadata } from "../Article";
import Body from "../../articles/torsion.mdx";

const slug = "torsion";
export const metadata = articleMetadata(slug);

export default function Page() {
  return <Article slug={slug} body={Body} />;
}
