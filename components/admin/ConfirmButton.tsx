"use client";

import { useRef, useState } from "react";
import Modal from "@/components/ui/Modal";

// A submit button that asks first, in the site's own popup (not the browser's).
export default function ConfirmButton({
  message,
  className,
  children,
  title = "Please confirm",
  confirmLabel = "Yes, continue",
  name,
  value,
}: {
  message: string;
  className?: string;
  children: React.ReactNode;
  title?: string;
  confirmLabel?: string;
  name?: string;
  value?: string;
}) {
  const [open, setOpen] = useState(false);
  const submit = useRef<HTMLButtonElement>(null);
  return (
    <>
      <button type="button" className={className} onClick={() => setOpen(true)}>
        {children}
      </button>
      <button ref={submit} type="submit" name={name} value={value} hidden tabIndex={-1} aria-hidden />
      <Modal open={open} onClose={() => setOpen(false)} title={title}>
        <p className="text-sm text-ink/80">{message}</p>
        <div className="mt-6 flex flex-wrap justify-end gap-3">
          <button type="button" className="btn-ghost" onClick={() => setOpen(false)}>Cancel</button>
          <button
            type="button"
            data-autofocus
            className="btn"
            onClick={() => { setOpen(false); submit.current?.click(); }}
          >
            {confirmLabel}
          </button>
        </div>
      </Modal>
    </>
  );
}
