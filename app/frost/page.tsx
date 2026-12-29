import Article, { articleMetadata } from "../Article";
import Body from "../../articles/frost.mdx";

const slug = "frost";
export const metadata = articleMetadata(slug);

export default function Page() {
  return <Article slug={slug} body={Body} />;
}
