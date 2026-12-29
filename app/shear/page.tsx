import Article, { articleMetadata } from "../Article";
import Body from "../../articles/shear.mdx";

const slug = "shear";
export const metadata = articleMetadata(slug);

export default function Page() {
  return <Article slug={slug} body={Body} />;
}
