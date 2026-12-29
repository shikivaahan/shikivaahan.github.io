import Article, { articleMetadata } from "../Article";
import Body from "../../articles/sparse.mdx";

const slug = "sparse";
export const metadata = articleMetadata(slug);

export default function Page() {
  return <Article slug={slug} body={Body} />;
}
