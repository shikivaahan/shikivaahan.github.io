import Article, { articleMetadata } from "../Article";
import Body from "../../articles/pyramid.mdx";

const slug = "pyramid";
export const metadata = articleMetadata(slug);

export default function Page() {
  return <Article slug={slug} body={Body} />;
}
