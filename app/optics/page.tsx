import Article, { articleMetadata } from "../Article";
import Body from "../../articles/optics.mdx";

const slug = "optics";
export const metadata = articleMetadata(slug);

export default function Page() {
  return <Article slug={slug} body={Body} />;
}
