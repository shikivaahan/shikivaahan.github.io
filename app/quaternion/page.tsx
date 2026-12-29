import Article, { articleMetadata } from "../Article";
import Body from "../../articles/quaternion.mdx";

const slug = "quaternion";
export const metadata = articleMetadata(slug);

export default function Page() {
  return <Article slug={slug} body={Body} />;
}
