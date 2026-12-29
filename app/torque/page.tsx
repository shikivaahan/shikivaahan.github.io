import Article, { articleMetadata } from "../Article";
import Body from "../../articles/torque.mdx";

const slug = "torque";
export const metadata = articleMetadata(slug);

export default function Page() {
  return <Article slug={slug} body={Body} />;
}
