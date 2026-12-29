import Article, { articleMetadata } from "../Article";
import Body from "../../articles/propagator.mdx";

const slug = "propagator";
export const metadata = articleMetadata(slug);

export default function Page() {
  return <Article slug={slug} body={Body} />;
}
