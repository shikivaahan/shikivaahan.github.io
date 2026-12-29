import Article, { articleMetadata } from "../Article";
import Body from "../../articles/fog.mdx";

const slug = "fog";
export const metadata = articleMetadata(slug);

export default function Page() {
  return <Article slug={slug} body={Body} />;
}
