import Article, { articleMetadata } from "../Article";
import Body from "../../articles/buckling.mdx";

const slug = "buckling";
export const metadata = articleMetadata(slug);

export default function Page() {
  return <Article slug={slug} body={Body} />;
}
