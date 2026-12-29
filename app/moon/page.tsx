import Article, { articleMetadata } from "../Article";
import Body from "../../articles/moon.mdx";

const slug = "moon";
export const metadata = articleMetadata(slug);

export default function Page() {
  return <Article slug={slug} body={Body} />;
}
