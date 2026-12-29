import Article, { articleMetadata } from "../Article";
import Body from "../../articles/trust.mdx";

const slug = "trust";
export const metadata = articleMetadata(slug);

export default function Page() {
  return <Article slug={slug} body={Body} />;
}
