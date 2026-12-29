import Article, { articleMetadata } from "../Article";
import Body from "../../articles/barrier.mdx";

const slug = "barrier";
export const metadata = articleMetadata(slug);

export default function Page() {
  return <Article slug={slug} body={Body} />;
}
