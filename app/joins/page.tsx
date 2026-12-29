import Article, { articleMetadata } from "../Article";
import Body from "../../articles/joins.mdx";

const slug = "joins";
export const metadata = articleMetadata(slug);

export default function Page() {
  return <Article slug={slug} body={Body} />;
}
