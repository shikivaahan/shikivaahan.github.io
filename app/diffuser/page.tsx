import Article, { articleMetadata } from "../Article";
import Body from "../../articles/diffuser.mdx";

const slug = "diffuser";
export const metadata = articleMetadata(slug);

export default function Page() {
  return <Article slug={slug} body={Body} />;
}
