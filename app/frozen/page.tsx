import Article, { articleMetadata } from "../Article";
import Body from "../../articles/frozen.mdx";

const slug = "frozen";
export const metadata = articleMetadata(slug);

export default function Page() {
  return <Article slug={slug} body={Body} />;
}
