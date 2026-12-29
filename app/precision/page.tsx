import Article, { articleMetadata } from "../Article";
import Body from "../../articles/precision.mdx";

const slug = "precision";
export const metadata = articleMetadata(slug);

export default function Page() {
  return <Article slug={slug} body={Body} />;
}
