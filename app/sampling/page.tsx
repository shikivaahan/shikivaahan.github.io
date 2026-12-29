import Article, { articleMetadata } from "../Article";
import Body from "../../articles/sampling.mdx";

const slug = "sampling";
export const metadata = articleMetadata(slug);

export default function Page() {
  return <Article slug={slug} body={Body} />;
}
