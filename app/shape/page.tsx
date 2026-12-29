import Article, { articleMetadata } from "../Article";
import Body from "../../articles/shape.mdx";

const slug = "shape";
export const metadata = articleMetadata(slug);

export default function Page() {
  return <Article slug={slug} body={Body} />;
}
