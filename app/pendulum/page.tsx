import Article, { articleMetadata } from "../Article";
import Body from "../../articles/pendulum.mdx";

const slug = "pendulum";
export const metadata = articleMetadata(slug);

export default function Page() {
  return <Article slug={slug} body={Body} />;
}
