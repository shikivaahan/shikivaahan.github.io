import Article, { articleMetadata } from "../Article";
import Body from "../../articles/heat.mdx";

const slug = "heat";
export const metadata = articleMetadata(slug);

export default function Page() {
  return <Article slug={slug} body={Body} />;
}
