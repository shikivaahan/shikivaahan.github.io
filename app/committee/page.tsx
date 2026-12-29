import Article, { articleMetadata } from "../Article";
import Body from "../../articles/committee.mdx";

const slug = "committee";
export const metadata = articleMetadata(slug);

export default function Page() {
  return <Article slug={slug} body={Body} />;
}
