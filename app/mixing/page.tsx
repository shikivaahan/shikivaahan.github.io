import Article, { articleMetadata } from "../Article";
import Body from "../../articles/mixing.mdx";

const slug = "mixing";
export const metadata = articleMetadata(slug);

export default function Page() {
  return <Article slug={slug} body={Body} />;
}
