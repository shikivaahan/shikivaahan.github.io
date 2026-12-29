import Article, { articleMetadata } from "../Article";
import Body from "../../articles/damping.mdx";

const slug = "damping";
export const metadata = articleMetadata(slug);

export default function Page() {
  return <Article slug={slug} body={Body} />;
}
