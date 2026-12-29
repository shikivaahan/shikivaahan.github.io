import Article, { articleMetadata } from "../Article";
import Body from "../../articles/contracts.mdx";

const slug = "contracts";
export const metadata = articleMetadata(slug);

export default function Page() {
  return <Article slug={slug} body={Body} />;
}
