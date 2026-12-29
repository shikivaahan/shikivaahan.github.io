import Article, { articleMetadata } from "../Article";
import Body from "../../articles/retry.mdx";

const slug = "retry";
export const metadata = articleMetadata(slug);

export default function Page() {
  return <Article slug={slug} body={Body} />;
}
