import Article, { articleMetadata } from "../Article";
import Body from "../../articles/totals.mdx";

const slug = "totals";
export const metadata = articleMetadata(slug);

export default function Page() {
  return <Article slug={slug} body={Body} />;
}
