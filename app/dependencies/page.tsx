import Article, { articleMetadata } from "../Article";
import Body from "../../articles/dependencies.mdx";

const slug = "dependencies";
export const metadata = articleMetadata(slug);

export default function Page() {
  return <Article slug={slug} body={Body} />;
}
