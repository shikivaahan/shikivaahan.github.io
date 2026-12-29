import Article, { articleMetadata } from "../Article";
import Body from "../../articles/frames.mdx";

const slug = "frames";
export const metadata = articleMetadata(slug);

export default function Page() {
  return <Article slug={slug} body={Body} />;
}
