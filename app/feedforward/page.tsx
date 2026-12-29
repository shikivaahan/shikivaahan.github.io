import Article, { articleMetadata } from "../Article";
import Body from "../../articles/feedforward.mdx";

const slug = "feedforward";
export const metadata = articleMetadata(slug);

export default function Page() {
  return <Article slug={slug} body={Body} />;
}
