import Article, { articleMetadata } from "../Article";
import Body from "../../articles/wind.mdx";

const slug = "wind";
export const metadata = articleMetadata(slug);

export default function Page() {
  return <Article slug={slug} body={Body} />;
}
