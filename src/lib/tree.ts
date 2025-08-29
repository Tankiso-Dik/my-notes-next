import type { Row } from "./baserow";

export type Node = Row & { children: Node[] };

export function buildTree(rows: Row[]): Node[] {
  const byName = new Map<string, Node>();
  const roots: Node[] = [];

  rows.forEach((r) => byName.set(r.Name, { ...r, children: [] }));

  byName.forEach((node) => {
    const parentName = (node.Parent_Name || "").trim();
    if (parentName && byName.has(parentName)) {
      byName.get(parentName)!.children.push(node);
    } else {
      roots.push(node);
    }
  });

  const sort = (a: Node, b: Node) => {
    if (a.Type !== b.Type) return a.Type === "Folder" ? -1 : 1;
    return a.Name.localeCompare(b.Name);
  };
  const dfsSort = (n: Node) => (n.children.sort(sort), n.children.forEach(dfsSort));
  roots.sort(sort).forEach(dfsSort);

  return roots;
}

