import Article, { articleMetadata } from "../Article";
import Body from "../../articles/fan.mdx";

const slug = "fan";
export const metadata = articleMetadata(slug);

export default function Page() {
  return <Article slug={slug} body={Body} />;
}
