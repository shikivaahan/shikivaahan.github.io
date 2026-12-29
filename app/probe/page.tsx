import Article, { articleMetadata } from "../Article";
import Body from "../../articles/probe.mdx";

const slug = "probe";
export const metadata = articleMetadata(slug);

export default function Page() {
  return <Article slug={slug} body={Body} />;
}
