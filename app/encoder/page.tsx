import Article, { articleMetadata } from "../Article";
import Body from "../../articles/encoder.mdx";

const slug = "encoder";
export const metadata = articleMetadata(slug);

export default function Page() {
  return <Article slug={slug} body={Body} />;
}
