import Article, { articleMetadata } from "../Article";
import Body from "../../articles/stress.mdx";

const slug = "stress";
export const metadata = articleMetadata(slug);

export default function Page() {
  return <Article slug={slug} body={Body} />;
}
