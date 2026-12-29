import Article, { articleMetadata } from "../Article";
import Body from "../../articles/recurrence.mdx";

const slug = "recurrence";
export const metadata = articleMetadata(slug);

export default function Page() {
  return <Article slug={slug} body={Body} />;
}
