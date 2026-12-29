import Article, { articleMetadata } from "../Article";
import Body from "../../articles/stability.mdx";

const slug = "stability";
export const metadata = articleMetadata(slug);

export default function Page() {
  return <Article slug={slug} body={Body} />;
}
