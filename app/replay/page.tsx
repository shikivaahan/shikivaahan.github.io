import Article, { articleMetadata } from "../Article";
import Body from "../../articles/replay.mdx";

const slug = "replay";
export const metadata = articleMetadata(slug);

export default function Page() {
  return <Article slug={slug} body={Body} />;
}
