"use client";

import { useEffect, useRef } from "react";

interface ModalDialogProps {
  open: boolean;
  onClose: () => void;
  ariaLabel: string;
  variant?: "sheet" | "fullscreen";
  darkBackdrop?: boolean;
  children: React.ReactNode;
}

export function ModalDialog({
  open,
  onClose,
  ariaLabel,
  variant = "sheet",
  darkBackdrop = false,
  children,
}: ModalDialogProps) {
  const dialogRef = useRef<HTMLDialogElement>(null);

  useEffect(() => {
    const dialog = dialogRef.current;
    if (!dialog) return;
    if (open && !dialog.open) {
      dialog.showModal();
    } else if (!open && dialog.open) {
      dialog.close();
    }
  }, [open]);

  if (!open) return null;

  return (
    <dialog
      ref={dialogRef}
      aria-label={ariaLabel}
      onCancel={(e) => {
        e.preventDefault();
        onClose();
      }}
      onClick={(e) => {
        if (e.target === dialogRef.current) {
          onClose();
        }
      }}
      className={`fixed inset-0 m-0 h-full max-h-none w-full max-w-none overflow-y-auto border-0 bg-transparent p-0 ${
        darkBackdrop ? "backdrop:bg-black/80" : "backdrop:bg-black/60"
      } ${
        variant === "fullscreen"
          ? "flex flex-col items-center justify-between"
          : "flex items-end justify-center p-4"
      }`}
    >
      {children}
    </dialog>
  );
}
