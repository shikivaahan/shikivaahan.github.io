import Article, { articleMetadata } from "../Article";
import Body from "../../articles/distance.mdx";

const slug = "distance";
export const metadata = articleMetadata(slug);

export default function Page() {
  return <Article slug={slug} body={Body} />;
}
