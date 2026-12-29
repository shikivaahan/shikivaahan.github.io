import Article, { articleMetadata } from "../Article";
import Body from "../../articles/newton.mdx";

const slug = "newton";
export const metadata = articleMetadata(slug);

export default function Page() {
  return <Article slug={slug} body={Body} />;
}
