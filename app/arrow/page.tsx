import Article, { articleMetadata } from "../Article";
import Body from "../../articles/arrow.mdx";

const slug = "arrow";
export const metadata = articleMetadata(slug);

export default function Page() {
  return <Article slug={slug} body={Body} />;
}
