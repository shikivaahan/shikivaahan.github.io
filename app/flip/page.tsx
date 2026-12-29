import Article, { articleMetadata } from "../Article";
import Body from "../../articles/flip.mdx";

const slug = "flip";
export const metadata = articleMetadata(slug);

export default function Page() {
  return <Article slug={slug} body={Body} />;
}
