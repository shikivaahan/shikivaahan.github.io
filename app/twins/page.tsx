import Article, { articleMetadata } from "../Article";
import Body from "../../articles/twins.mdx";

const slug = "twins";
export const metadata = articleMetadata(slug);

export default function Page() {
  return <Article slug={slug} body={Body} />;
}
