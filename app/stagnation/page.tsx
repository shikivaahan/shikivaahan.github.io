import Article, { articleMetadata } from "../Article";
import Body from "../../articles/stagnation.mdx";

const slug = "stagnation";
export const metadata = articleMetadata(slug);

export default function Page() {
  return <Article slug={slug} body={Body} />;
}
