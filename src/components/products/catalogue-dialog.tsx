"use client";

import { ButtonControl } from "@/components/ui/button";
import { useEffect, useId, useRef, type ReactNode } from "react";
import { X } from "lucide-react";

export function CatalogueDialog({
  title,
  children,
  onClose,
  drawer = false,
}: {
  title: string;
  children: ReactNode;
  onClose: () => void;
  drawer?: boolean;
}) {
  const ref = useRef<HTMLDialogElement>(null);
  const id = useId();
  useEffect(() => {
    const dialog = ref.current;
    dialog?.showModal();
    return () => dialog?.close();
  }, []);
  return (
    <dialog
      ref={ref}
      aria-labelledby={id}
      onCancel={(event) => {
        event.preventDefault();
        onClose();
      }}
      onClick={(event) => {
        if (event.target === event.currentTarget) onClose();
      }}
      className={
        drawer
          ? "bg-surface text-graphite fixed inset-y-0 left-0 m-0 h-dvh max-h-dvh w-[min(88vw,24rem)] max-w-none p-0 backdrop:bg-black/55"
          : "bg-surface text-graphite fixed inset-0 m-auto max-h-[calc(100dvh_-_2rem)] w-[calc(100%_-_2rem)] max-w-5xl rounded-xl p-0 backdrop:bg-black/55"
      }
    >
      <div className="min-h-full">
        <header className="border-line bg-surface sticky top-0 z-10 flex items-center justify-between gap-4 border-b px-5 py-3 sm:px-7">
          <h2 id={id} className="type-h4">
            {title}
          </h2>
          <ButtonControl
            type="button"
            onClick={onClose}
            aria-label="Close dialog"
            className="border-line hover:bg-surface-muted grid size-10 shrink-0 place-items-center rounded-lg border"
          >
            <X aria-hidden className="size-5" />
          </ButtonControl>
        </header>
        <div className="p-5 sm:p-7">{children}</div>
      </div>
    </dialog>
  );
}
