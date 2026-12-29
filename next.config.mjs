import mdx from "@next/mdx";
import math from "remark-math";
import katex from "rehype-katex";
export default mdx({
  options: { remarkPlugins: [math], rehypePlugins: [katex] },
})({ output: "export", trailingSlash: true, devIndicators: false });
