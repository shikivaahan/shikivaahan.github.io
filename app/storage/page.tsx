import Article, { articleMetadata } from "../Article";
import Body from "../../articles/storage.mdx";

const slug = "storage";
export const metadata = articleMetadata(slug);

export default function Page() {
  return <Article slug={slug} body={Body} />;
}
