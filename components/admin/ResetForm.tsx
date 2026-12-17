"use client";

import { useRef, useState } from "react";
import Modal from "@/components/ui/Modal";
import { resetTestData } from "@/app/internal-admin/actions";

export default function ResetForm() {
  const [open, setOpen] = useState(false);
  const [word, setWord] = useState("");
  const submit = useRef<HTMLButtonElement>(null);
  const ok = word.trim().toUpperCase() === "RESET";
  return (
    <form action={resetTestData} className="mt-8 space-y-4">
      <label className="flex items-start gap-3 text-sm"><input type="checkbox" name="products" className="mt-1" /> <span>Also delete all <b>products</b> and their photos</span></label>
      <label className="flex items-start gap-3 text-sm"><input type="checkbox" name="text" className="mt-1" /> <span>Also reset <b>site text</b> to the original wording</span></label>
      <input type="hidden" name="confirm" value={word} />
      <button type="button" className="btn !bg-red-700" onClick={() => { setWord(""); setOpen(true); }}>Reset everything</button>
      <button ref={submit} type="submit" hidden tabIndex={-1} aria-hidden />
      <Modal open={open} onClose={() => setOpen(false)} title="Delete all test data?">
        <p className="text-sm text-ink/80">
          All orders, customer messages, receipts and alerts will be deleted for good, and order numbers will start again from #1001. This cannot be undone.
        </p>
        <label className="label mt-4" htmlFor="reset-word">Type RESET to confirm</label>
        <input id="reset-word" className="field" autoComplete="off" value={word} onChange={(e) => setWord(e.target.value)} />
        <div className="mt-6 flex justify-end gap-3">
          <button type="button" className="btn-ghost" onClick={() => setOpen(false)}>Cancel</button>
          <button type="button" disabled={!ok} className="btn !bg-red-700 disabled:opacity-40" onClick={() => { setOpen(false); submit.current?.click(); }}>Delete everything</button>
        </div>
      </Modal>
    </form>
  );
}
