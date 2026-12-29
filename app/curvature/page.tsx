import Article, { articleMetadata } from "../Article";
import Body from "../../articles/curvature.mdx";

const slug = "curvature";
export const metadata = articleMetadata(slug);

export default function Page() {
  return <Article slug={slug} body={Body} />;
}
