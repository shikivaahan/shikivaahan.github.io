import Article, { articleMetadata } from "../Article";
import Body from "../../articles/labels.mdx";

const slug = "labels";
export const metadata = articleMetadata(slug);

export default function Page() {
  return <Article slug={slug} body={Body} />;
}
