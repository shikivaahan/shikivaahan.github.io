import Article, { articleMetadata } from "../Article";
import Body from "../../articles/snow.mdx";

const slug = "snow";
export const metadata = articleMetadata(slug);

export default function Page() {
  return <Article slug={slug} body={Body} />;
}
