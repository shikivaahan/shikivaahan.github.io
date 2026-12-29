import Article, { articleMetadata } from "../Article";
import Body from "../../articles/thermometer.mdx";

const slug = "thermometer";
export const metadata = articleMetadata(slug);

export default function Page() {
  return <Article slug={slug} body={Body} />;
}
