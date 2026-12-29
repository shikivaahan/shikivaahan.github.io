import Article, { articleMetadata } from "../Article";
import Body from "../../articles/laplace.mdx";

const slug = "laplace";
export const metadata = articleMetadata(slug);

export default function Page() {
  return <Article slug={slug} body={Body} />;
}
