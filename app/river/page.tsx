import Article, { articleMetadata } from "../Article";
import Body from "../../articles/river.mdx";

const slug = "river";
export const metadata = articleMetadata(slug);

export default function Page() {
  return <Article slug={slug} body={Body} />;
}
