import { useEffect, useRef } from "react";

export type MenuItem = {
  label: string;
  onClick: () => void;
  danger?: boolean;
  disabled?: boolean;
};

export default function ContextMenu({
  open,
  x,
  y,
  items,
  onClose,
}: { open: boolean; x: number; y: number; items: MenuItem[]; onClose: () => void }) {
  const ref = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") onClose();
    };
    const onClick = (e: MouseEvent) => {
      if (!ref.current) return;
      if (!ref.current.contains(e.target as Node)) onClose();
    };
    window.addEventListener("keydown", onKey);
    window.addEventListener("mousedown", onClick);
    return () => {
      window.removeEventListener("keydown", onKey);
      window.removeEventListener("mousedown", onClick);
    };
  }, [open, onClose]);

  if (!open) return null;
  return (
    <div className="fixed inset-0 z-50">
      <div
        ref={ref}
        className="fixed min-w-40 max-w-xs rounded-md shadow-lg border border-gray-200 dark:border-gray-700 bg-white dark:bg-gray-900 text-sm py-1"
        style={{ left: x, top: y }}
      >
        {items.map((it, idx) => (
          <button
            key={idx}
            disabled={it.disabled}
            className={`block w-full text-left px-3 py-1.5 hover:bg-gray-100 dark:hover:bg-gray-800 ${
              it.danger ? "text-red-600" : ""
            } ${it.disabled ? "opacity-50 cursor-not-allowed" : ""}`}
            onClick={() => { it.onClick(); onClose(); }}
          >
            {it.label}
          </button>
        ))}
      </div>
    </div>
  );
}

