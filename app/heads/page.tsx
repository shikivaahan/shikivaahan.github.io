import Article, { articleMetadata } from "../Article";
import Body from "../../articles/heads.mdx";

const slug = "heads";
export const metadata = articleMetadata(slug);

export default function Page() {
  return <Article slug={slug} body={Body} />;
}
