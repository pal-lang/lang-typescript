import type { Node } from "@pal-lang/sdk/lang";

/**
 * A JSX tag name (`<Row>`, `<Widgets.Button>`) is no script access of the TSX grammar: the access is dropped, and a
 * component reader of the framework that writes such tags (a framework plugin's `nativeComponents`) reads the tag.
 */
export function scriptAccess(node: Node): boolean {
  let name = node;
  while (name.parent?.type === "member_expression") name = name.parent;
  const parent = name.parent;
  return !(parent?.type.startsWith("jsx_") && parent.childForFieldName("name")?.id === name.id);
}
