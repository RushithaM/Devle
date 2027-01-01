import { X } from "lucide-react";
import { useEffect, useRef, type ReactNode } from "react";

interface SheetProps {
  title: string;
  onClose: () => void;
  children: ReactNode;
}

/** A card over the page: low on a phone, near the thumb, and centred on bigger screens. */
export function Sheet({ title, onClose, children }: SheetProps) {
  const dialog = useRef<HTMLDialogElement>(null);

  useEffect(() => {
    const element = dialog.current;
    if (element && !element.open) element.showModal();
  }, []);

  const close = () => dialog.current?.close();

  return (
    <dialog
      ref={dialog}
      aria-label={title}
      onClose={onClose}
      className="mx-auto mt-auto mb-4 w-[calc(100vw-2rem)] max-w-sm animate-rise rounded-3xl border border-border bg-surface p-6 text-text backdrop:bg-black/40 sm:my-auto"
    >
      <div className="flex items-center justify-between">
        <h2 className="text-xl font-extrabold">{title}</h2>
        <button type="button" aria-label="Close" onClick={close} className="icon-btn -mr-2.5">
          <X size={22} aria-hidden />
        </button>
      </div>
      <div className="mt-3 mb-6">{children}</div>
      <button type="button" autoFocus onClick={close} className="btn btn-primary w-full">
        Got it
      </button>
    </dialog>
  );
}
