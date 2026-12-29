import Article, { articleMetadata } from "../Article";
import Body from "../../articles/gauge.mdx";

const slug = "gauge";
export const metadata = articleMetadata(slug);

export default function Page() {
  return <Article slug={slug} body={Body} />;
}
