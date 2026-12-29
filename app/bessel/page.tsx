import Article, { articleMetadata } from "../Article";
import Body from "../../articles/bessel.mdx";

const slug = "bessel";
export const metadata = articleMetadata(slug);

export default function Page() {
  return <Article slug={slug} body={Body} />;
}
