import Article, { articleMetadata } from "../Article";
import Body from "../../articles/tyres.mdx";

const slug = "tyres";
export const metadata = articleMetadata(slug);

export default function Page() {
  return <Article slug={slug} body={Body} />;
}
