import Article, { articleMetadata } from "../Article";
import Body from "../../articles/rarefied.mdx";

const slug = "rarefied";
export const metadata = articleMetadata(slug);

export default function Page() {
  return <Article slug={slug} body={Body} />;
}
