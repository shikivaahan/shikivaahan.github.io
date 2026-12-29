import Article, { articleMetadata } from "../Article";
import Body from "../../articles/saturn.mdx";

const slug = "saturn";
export const metadata = articleMetadata(slug);

export default function Page() {
  return <Article slug={slug} body={Body} />;
}
