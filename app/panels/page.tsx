import Article, { articleMetadata } from "../Article";
import Body from "../../articles/panels.mdx";

const slug = "panels";
export const metadata = articleMetadata(slug);

export default function Page() {
  return <Article slug={slug} body={Body} />;
}
