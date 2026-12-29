import Article, { articleMetadata } from "../Article";
import Body from "../../articles/certificates.mdx";

const slug = "certificates";
export const metadata = articleMetadata(slug);

export default function Page() {
  return <Article slug={slug} body={Body} />;
}
