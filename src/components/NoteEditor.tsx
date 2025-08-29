import { useEffect, useState, useCallback } from "react";

export default function NoteEditor({
  value, onChange, readOnly, saving, lastSavedAt
}: { value: string; onChange: (v: string)=>void; readOnly?: boolean; saving?: boolean; lastSavedAt?: Date|null }) {
  const [text, setText] = useState(value || "");

  useEffect(() => { setText(value || ""); }, [value]);

  // debounce 800ms
  useEffect(() => {
    const t = setTimeout(() => { if (!readOnly) onChange(text); }, 800);
    return () => clearTimeout(t);
  }, [text, onChange, readOnly]);

  const onKeyDown = useCallback((e: React.KeyboardEvent<HTMLTextAreaElement>) => {
    if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 's') {
      e.preventDefault();
      if (!readOnly) onChange(text); // flush save immediately
    }
  }, [text, onChange, readOnly]);

  return (
    <div className="h-full flex flex-col">
      <div className="text-xs text-gray-500 mb-2 h-5">
        {saving ? (
          <span>Saving…</span>
        ) : lastSavedAt ? (
          <span>Saved · {lastSavedAt.toLocaleTimeString()}</span>
        ) : null}
      </div>
      <textarea
        className="w-full h-full p-3 font-mono text-sm rounded border border-gray-200 dark:border-gray-700 bg-white dark:bg-gray-900"
        value={text}
        onChange={e=>setText(e.target.value)}
        onKeyDown={onKeyDown}
        placeholder="Write your note…"
      />
    </div>
  );
}
