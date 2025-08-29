import { Node } from "../lib/tree";
type Props = {
  open: boolean;
  onClose: () => void;
  onConfirm: (targetFolderName: string) => void;
  folders: Node[];
  currentParent?: string;
};

export default function MoveModal({ open, onClose, onConfirm, folders, currentParent }: Props) {
  if (!open) return null;
  return (
    <div className="fixed inset-0 bg-black/40 flex items-center justify-center z-50">
      <div className="bg-white dark:bg-gray-900 rounded-xl shadow-xl w-full max-w-md p-4">
        <h3 className="text-lg font-semibold mb-3">Move to…</h3>
        <div className="max-h-64 overflow-auto space-y-1">
          <div className="mb-2">
            <button
              className={`w-full text-left px-2 py-1 rounded hover:bg-gray-100 dark:hover:bg-gray-800 ${!currentParent ? "opacity-60" : ""}`}
              onClick={() => { onConfirm(""); onClose(); }}
            >
              (Root)
            </button>
          </div>
          <FolderList folders={folders} onPick={(name) => { onConfirm(name); onClose(); }} currentParent={currentParent} />
        </div>
        <div className="mt-4 text-right">
          <button className="px-3 py-1 rounded bg-gray-200 dark:bg-gray-700" onClick={onClose}>Cancel</button>
        </div>
      </div>
    </div>
  );
}

function FolderList({ folders, onPick, currentParent }: { folders: Node[]; onPick: (name: string) => void; currentParent?: string }) {
  return (
    <ul>
      {folders.filter(f => f.Type === "Folder").map((f) => (
        <li key={f.id} className="pl-2">
          <button
            className={`w-full text-left px-2 py-1 rounded hover:bg-gray-100 dark:hover:bg-gray-800 ${currentParent === f.Name ? "opacity-60" : ""}`}
            onClick={() => onPick(f.Name)}
          >
            {f.Name}
          </button>
          {f.children?.length ? (
            <div className="pl-4">
              <FolderList folders={f.children.filter(c => c.Type === "Folder")} onPick={onPick} currentParent={currentParent} />
            </div>
          ) : null}
        </li>
      ))}
    </ul>
  );
}
