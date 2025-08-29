import Head from "next/head";
import { useEffect, useMemo, useState } from "react";
import { useRows, useCreate, usePatch, useDelete } from "../hooks/useNotes";
import { buildTree, Node } from "../lib/tree";
import Tree from "../components/Tree";
import MoveModal from "../components/MoveModal";
import NoteEditor from "../components/NoteEditor";
import { toDateString } from "../utils/date";

export default function HomePage() {
  const rowsQ = useRows();
  const createM = useCreate();
  const patchM = usePatch();
  const deleteM = useDelete();
  const [selected, setSelected] = useState<Node | null>(null);
  const [moveOpen, setMoveOpen] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [search, setSearch] = useState("");
  const [lastSavedAt, setLastSavedAt] = useState<Date | null>(null);

  const tree = useMemo(() => (rowsQ.data ? buildTree(rowsQ.data) : []), [rowsQ.data]);
  const foldersOnly = useMemo(() => tree.filter((n) => n.Type === "Folder"), [tree]);

  useEffect(() => {
    const err = (createM.error || patchM.error || deleteM.error) as any;
    if (err) setErrorMsg(String(err.message || err));
  }, [createM.error, patchM.error, deleteM.error]);

  const filterTree = (nodes: Node[], q: string): Node[] => {
    if (!q) return nodes;
    const needle = q.toLowerCase();
    const visit = (n: Node): Node | null => {
      const self = n.Name.toLowerCase().includes(needle);
      const children = (n.children || []).map(visit).filter(Boolean) as Node[];
      if (self || children.length) return { ...n, children };
      return null;
    };
    return nodes.map(visit).filter(Boolean) as Node[];
  };

  const filteredTree = useMemo(() => filterTree(tree, search), [tree, search]);

  const onCreate = async (parent?: Node) => {
    const isNote = parent?.Type !== "Folder" ? true : confirm("Create a NOTE inside this folder? Click Cancel for a FOLDER.");
    const name = prompt("Name?");
    if (!name) return;
    await createM.mutateAsync({
      Name: name,
      Type: isNote ? "Note" : "Folder",
      Parent_Name: parent?.Name || "",
      Content: isNote ? "" : "",
    });
  };

  const onRename = async (n: Node) => {
    const name = prompt("New name:", n.Name);
    if (!name || name === n.Name) return;
    const oldName = n.Name;
    await patchM.mutateAsync({ id: n.id, payload: { Name: name } });
    if (n.Type === "Folder") {
      const rows = rowsQ.data || [];
      const children = rows.filter(r => (r.Parent_Name || "").trim() === oldName);
      if (children.length) {
        await Promise.all(children.map(ch =>
          patchM.mutateAsync({ id: ch.id, payload: { Parent_Name: name } })
        ));
      }
    }
  };

  const onDelete = async (n: Node) => {
    const childCount = (rowsQ.data || []).filter(r => (r.Parent_Name || "").trim() === n.Name).length;
    const warn = childCount > 0 ? "\n\nThis won’t delete children automatically." : "";
    if (!confirm(`Delete "${n.Name}"?${warn}`)) return;
    await deleteM.mutateAsync(n.id);
    if (selected?.id === n.id) setSelected(null);
  };

  const createNote = async (parent?: Node) => {
    const name = prompt("Note name?");
    if (!name) return;
    await createM.mutateAsync({
      Name: name,
      Type: "Note",
      Parent_Name: parent?.Name || "",
      Content: "",
    });
  };

  const createFolder = async (parent?: Node) => {
    const name = prompt("Folder name?");
    if (!name) return;
    await createM.mutateAsync({
      Name: name,
      Type: "Folder",
      Parent_Name: parent?.Name || "",
    });
  };

  const onMove = async (n: Node) => {
    setSelected(n);
    setMoveOpen(true);
  };

  const confirmMove = async (targetFolderName: string) => {
    if (!selected) return;
    await patchM.mutateAsync({ id: selected.id, payload: { Parent_Name: targetFolderName } });
  };

  const onContentChange = async (text: string) => {
    if (!selected || selected.Type !== "Note") return;
    await patchM.mutateAsync({ id: selected.id, payload: { Content: text } });
    setLastSavedAt(new Date());
  };

  return (
    <>
      <Head>
        <title>My Notes</title>
      </Head>
      <div className="h-screen grid grid-cols-[300px_1fr]">
        <aside className="border-r border-gray-200 dark:border-gray-800 p-3 overflow-auto">
          {errorMsg ? (
            <div className="mb-2 p-2 rounded bg-red-50 dark:bg-red-900/30 text-red-800 dark:text-red-200 text-xs flex justify-between items-center">
              <span>Error: {errorMsg}</span>
              <button className="ml-3 px-2 py-0.5 rounded bg-red-100 dark:bg-red-800" onClick={()=>setErrorMsg(null)}>Dismiss</button>
            </div>
          ) : null}
          <div className="flex items-center justify-between mb-3">
            <h1 className="text-lg font-semibold">My Notes</h1>
            <button
              className="px-2 py-1 text-sm rounded bg-blue-600 text-white"
              onClick={() => onCreate(undefined)}
            >
              + New
            </button>
          </div>
          <div className="mb-2">
            <input
              type="text"
              value={search}
              onChange={e=>setSearch(e.target.value)}
              placeholder="Search…"
              className="w-full px-2 py-1 text-sm rounded border border-gray-200 dark:border-gray-700 bg-white dark:bg-gray-900"
            />
          </div>
          {rowsQ.isLoading ? (
            <div className="space-y-2">
              {Array.from({length:8}).map((_,i)=>(
                <div key={i} className="h-6 rounded bg-gray-200 dark:bg-gray-800 animate-pulse" />
              ))}
            </div>
          ) : rowsQ.isError ? (
            <div className="p-2 text-sm text-red-600">{String(rowsQ.error)}</div>
          ) : (
            <Tree
              nodes={filteredTree}
              onSelect={setSelected}
              onCreateNote={createNote}
              onCreateFolder={createFolder}
              onRename={onRename}
              onDelete={onDelete}
              onMove={onMove}
              selectedId={selected?.id}
              searchTerm={search}
            />
          )}
        </aside>

        <main className="p-4 overflow-hidden">
          {!selected ? (
            <div className="text-gray-500">Select a note or folder.</div>
          ) : selected.Type === "Folder" ? (
            <div>
              <h2 className="text-xl font-semibold">{selected.Name}</h2>
              <div className="text-xs text-gray-500 mt-1">Folder • {toDateString(selected.Last_Modified)}</div>
              <div className="mt-4 text-sm text-gray-600">Use the + button or context actions to create items inside.</div>
            </div>
          ) : (
            <div className="h-full flex flex-col">
              <div className="mb-2">
                <h2 className="text-xl font-semibold">{selected.Name}</h2>
                <div className="text-xs text-gray-500 mt-1">Note • {toDateString(selected.Last_Modified)}</div>
              </div>
              <div className="flex-1 min-h-0">
                {rowsQ.isLoading ? (
                  <div className="p-3 text-sm text-gray-500">Loading…</div>
                ) : (
                  <NoteEditor value={selected.Content || ""} onChange={onContentChange} saving={patchM.isPending} lastSavedAt={lastSavedAt} />
                )}
              </div>
            </div>
          )}
        </main>

        <MoveModal
          open={moveOpen}
          onClose={() => setMoveOpen(false)}
          onConfirm={confirmMove}
          folders={foldersOnly}
          currentParent={selected?.Parent_Name}
        />
      </div>
    </>
  );
}
