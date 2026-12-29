import Article, { articleMetadata } from "../Article";
import Body from "../../articles/heap.mdx";

const slug = "heap";
export const metadata = articleMetadata(slug);

export default function Page() {
  return <Article slug={slug} body={Body} />;
}
