import Article, { articleMetadata } from "../Article";
import Body from "../../articles/parallel.mdx";

const slug = "parallel";
export const metadata = articleMetadata(slug);

export default function Page() {
  return <Article slug={slug} body={Body} />;
}
