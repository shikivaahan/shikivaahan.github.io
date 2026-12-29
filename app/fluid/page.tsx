import Article, { articleMetadata } from "../Article";
import Body from "../../articles/fluid.mdx";

const slug = "fluid";
export const metadata = articleMetadata(slug);

export default function Page() {
  return <Article slug={slug} body={Body} />;
}
