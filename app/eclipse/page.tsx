import Article, { articleMetadata } from "../Article";
import Body from "../../articles/eclipse.mdx";

const slug = "eclipse";
export const metadata = articleMetadata(slug);

export default function Page() {
  return <Article slug={slug} body={Body} />;
}
