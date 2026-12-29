import Article, { articleMetadata } from "../Article";
import Body from "../../articles/quadrature.mdx";

const slug = "quadrature";
export const metadata = articleMetadata(slug);

export default function Page() {
  return <Article slug={slug} body={Body} />;
}
