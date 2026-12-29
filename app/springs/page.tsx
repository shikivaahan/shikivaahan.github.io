import Article, { articleMetadata } from "../Article";
import Body from "../../articles/springs.mdx";

const slug = "springs";
export const metadata = articleMetadata(slug);

export default function Page() {
  return <Article slug={slug} body={Body} />;
}
