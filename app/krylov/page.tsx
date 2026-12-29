import Article, { articleMetadata } from "../Article";
import Body from "../../articles/krylov.mdx";

const slug = "krylov";
export const metadata = articleMetadata(slug);

export default function Page() {
  return <Article slug={slug} body={Body} />;
}
