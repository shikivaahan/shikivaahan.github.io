import Article, { articleMetadata } from "../Article";
import Body from "../../articles/spline.mdx";

const slug = "spline";
export const metadata = articleMetadata(slug);

export default function Page() {
  return <Article slug={slug} body={Body} />;
}
