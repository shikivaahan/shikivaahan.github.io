import mdx from "@next/mdx";
import math from "remark-math";
import katex from "rehype-katex";

// Build a native outline without shipping a client-side document scanner.
function outline() {
  const text = (node) => node.value ?? node.children?.map(text).join("") ?? "";
  const element = (tagName, children, properties = {}) => ({
    type: "element",
    tagName,
    children,
    properties,
  });
  return (tree) => {
    const links = tree.children
      .filter((node) => node.tagName === "h2")
      .map((h, i) => {
        const title = text(h);
        const id = `part-${i + 1}`;
        h.properties.id = id;
        return element("li", [
          element("a", [{ type: "text", value: title }], { href: `#${id}` }),
        ]);
      });
    if (links.length >= 2)
      tree.children.unshift(
        element("details", [
          element("summary", [
            { type: "text", value: "In this investigation" },
          ]),
          element("ol", links),
        ], { id: "outline" }),
      );
  };
}
export default mdx({
  options: { remarkPlugins: [math], rehypePlugins: [outline, katex] },
})({ output: "export", trailingSlash: true, devIndicators: false });
