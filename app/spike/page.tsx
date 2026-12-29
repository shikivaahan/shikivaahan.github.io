import Article, { articleMetadata } from "../Article";
import Body from "../../articles/spike.mdx";

const slug = "spike";
export const metadata = articleMetadata(slug);

export default function Page() {
  return <Article slug={slug} body={Body} />;
}
