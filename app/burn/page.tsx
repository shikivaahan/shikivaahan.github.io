import Article, { articleMetadata } from "../Article";
import Body from "../../articles/burn.mdx";

const slug = "burn";
export const metadata = articleMetadata(slug);

export default function Page() {
  return <Article slug={slug} body={Body} />;
}
