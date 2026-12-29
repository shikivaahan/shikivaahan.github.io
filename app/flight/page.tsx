import Article, { articleMetadata } from "../Article";
import Body from "../../articles/flight.mdx";

const slug = "flight";
export const metadata = articleMetadata(slug);

export default function Page() {
  return <Article slug={slug} body={Body} />;
}
