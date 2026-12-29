import Article, { articleMetadata } from "../Article";
import Body from "../../articles/flyby.mdx";

const slug = "flyby";
export const metadata = articleMetadata(slug);

export default function Page() {
  return <Article slug={slug} body={Body} />;
}
