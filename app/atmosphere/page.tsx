import Article, { articleMetadata } from "../Article";
import Body from "../../articles/atmosphere.mdx";

const slug = "atmosphere";
export const metadata = articleMetadata(slug);

export default function Page() {
  return <Article slug={slug} body={Body} />;
}
