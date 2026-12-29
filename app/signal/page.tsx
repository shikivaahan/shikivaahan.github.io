import Article, { articleMetadata } from "../Article";
import Body from "../../articles/signal.mdx";

const slug = "signal";
export const metadata = articleMetadata(slug);

export default function Page() {
  return <Article slug={slug} body={Body} />;
}
