import Article, { articleMetadata } from "../Article";
import Body from "../../articles/echo.mdx";

const slug = "echo";
export const metadata = articleMetadata(slug);

export default function Page() {
  return <Article slug={slug} body={Body} />;
}
