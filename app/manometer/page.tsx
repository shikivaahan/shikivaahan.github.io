import Article, { articleMetadata } from "../Article";
import Body from "../../articles/manometer.mdx";

const slug = "manometer";
export const metadata = articleMetadata(slug);

export default function Page() {
  return <Article slug={slug} body={Body} />;
}
