import Article, { articleMetadata } from "../Article";
import Body from "../../articles/quiet.mdx";

const slug = "quiet";
export const metadata = articleMetadata(slug);

export default function Page() {
  return <Article slug={slug} body={Body} />;
}
