import Article, { articleMetadata } from "../Article";
import Body from "../../articles/bars.mdx";

const slug = "bars";
export const metadata = articleMetadata(slug);

export default function Page() {
  return <Article slug={slug} body={Body} />;
}
