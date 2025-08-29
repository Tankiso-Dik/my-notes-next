import { Node } from "../lib/tree";
import { Folder, FileText, ChevronRight, ChevronDown, MoreVertical } from "lucide-react";
import ContextMenu, { MenuItem } from "./ContextMenu";
import { useMemo, useState } from "react";

type Props = {
  nodes: Node[];
  onSelect: (n: Node) => void;
  onCreateNote: (parent?: Node) => void;
  onCreateFolder: (parent?: Node) => void;
  onRename: (n: Node) => void;
  onDelete: (n: Node) => void;
  onMove: (n: Node) => void;
  selectedId?: number;
  searchTerm?: string;
};

export default function Tree(props: Props) {
  const [menuOpen, setMenuOpen] = useState(false);
  const [menuPos, setMenuPos] = useState<{ x: number; y: number }>({ x: 0, y: 0 });
  const [menuNode, setMenuNode] = useState<Node | null>(null);

  const openMenu = (node: Node, pos: { x: number; y: number }) => {
    setMenuNode(node);
    setMenuPos(pos);
    setMenuOpen(true);
  };

  const items: MenuItem[] = useMemo(() => {
    if (!menuNode) return [];
    const list: MenuItem[] = [];
    if (menuNode.Type === "Folder") {
      list.push(
        { label: "New Note here", onClick: () => props.onCreateNote(menuNode) },
        { label: "New Folder here", onClick: () => props.onCreateFolder(menuNode) },
      );
    }
    list.push(
      { label: "Rename", onClick: () => props.onRename(menuNode) },
      { label: "Move", onClick: () => props.onMove(menuNode) },
      { label: "Delete", onClick: () => props.onDelete(menuNode), danger: true },
    );
    return list;
  }, [menuNode]);

  return (
    <div className="text-sm">
      {props.nodes.map((n) => (
        <TreeNode key={n.id} node={n} {...props} depth={0} openMenu={openMenu} />
      ))}
      <ContextMenu open={menuOpen} x={menuPos.x} y={menuPos.y} items={items} onClose={() => setMenuOpen(false)} />
    </div>
  );
}

function TreeNode({
  node,
  depth,
  onSelect,
  onRename,
  onDelete,
  onMove,
  selectedId,
  searchTerm,
  openMenu,
}: Pick<Props, "onSelect" | "onRename" | "onDelete" | "onMove" | "selectedId" | "searchTerm"> & { node: Node; depth: number; openMenu: (n: Node, pos: { x: number; y: number }) => void }) {
  const isFolder = node.Type === "Folder";
  const [expanded, setExpanded] = useState(true);
  const indent = Math.min(depth, 6);
  const padClass = ["pl-0", "pl-4", "pl-8", "pl-12", "pl-16", "pl-20", "pl-24"][indent];

  let pressTimer: any;
  const startPress = (e: React.PointerEvent) => {
    if ((e as any).buttons === 2) return; // ignore right click
    const rect = (e.target as HTMLElement).getBoundingClientRect();
    const pos = { x: rect.left + 8, y: rect.top + 24 };
    pressTimer = window.setTimeout(() => openMenu(node, pos), 600);
  };
  const cancelPress = () => { if (pressTimer) window.clearTimeout(pressTimer); };
  const onContext = (e: React.MouseEvent) => { e.preventDefault(); openMenu(node, { x: e.clientX, y: e.clientY }); };
  const onKey = (e: React.KeyboardEvent) => {
    if ((e.shiftKey && e.key === "F10") || (e as any).key === "ContextMenu") {
      const rect = (e.target as HTMLElement).getBoundingClientRect();
      openMenu(node, { x: rect.left + 8, y: rect.top + 24 });
    }
  };

  return (
    <div className={`${padClass} py-1`}>
      <div
        className={`flex items-center gap-2 rounded px-2 py-1 cursor-pointer select-none
          ${selectedId === node.id ? "bg-blue-100/60 dark:bg-blue-900/40" : "hover:bg-gray-100 dark:hover:bg-gray-800"}`}
        onClick={() => onSelect(node)}
        onContextMenu={onContext}
        onPointerDown={startPress}
        onPointerUp={cancelPress}
        onPointerCancel={cancelPress}
        onPointerMove={cancelPress}
        onKeyDown={onKey}
        tabIndex={0}
      >
        {isFolder ? (
          <button
            className="shrink-0"
            onClick={(e) => { e.stopPropagation(); setExpanded(!expanded); }}
            aria-label={expanded ? "Collapse" : "Expand"}
          >
            {expanded ? <ChevronDown size={16} /> : <ChevronRight size={16} />}
          </button>
        ) : (
          <span className="w-4" />
        )}
        {isFolder ? <Folder size={16} /> : <FileText size={16} />}
        <span className="flex-1 truncate">{node.Name}</span>
        <button
          className="md:hidden px-1 py-0.5 rounded hover:bg-gray-200 dark:hover:bg-gray-700"
          aria-label="More"
          onClick={(e) => {
            e.stopPropagation();
            const rect = (e.currentTarget as HTMLElement).getBoundingClientRect();
            openMenu(node, { x: rect.left, y: rect.bottom });
          }}
        >
          <MoreVertical size={16} />
        </button>
      </div>
      {isFolder && (expanded || !!(typeof searchTerm === 'string' && searchTerm.length)) && node.children?.map((ch) => (
        <TreeNode
          key={ch.id}
          node={ch}
          depth={depth + 1}
          onSelect={onSelect}
          onRename={onRename}
          onDelete={onDelete}
          onMove={onMove}
          selectedId={selectedId}
          searchTerm={searchTerm}
          openMenu={openMenu}
        />
      ))}
    </div>
  );
}
