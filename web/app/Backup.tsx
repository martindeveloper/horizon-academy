import { Download, Upload, HardDrive, Undo2 } from "lucide-react";
import { motion, useReducedMotion } from "motion/react";
import { useRef, useState } from "react";

import { ui } from "../i18n/index.ts";
import { decode, encode, readProgress, storageKey, type Grades } from "./progress";
function summary(g: Grades) {
  const list = Object.values(g).filter((r) => r.attempts);
  return ui.backup.summary(
    list.length,
    list.reduce((s, r) => s + r.attempts, 0),
  );
}
export default function Backup({
  grades,
  ready,
  onChange,
}: {
  grades: Grades;
  ready: boolean;
  onChange: (g: Grades) => void;
}) {
  const quiet = useReducedMotion();
  const input = useRef<HTMLInputElement>(null);
  const [preview, setPreview] = useState<ReturnType<typeof decode> | null>(null);
  const [message, setMessage] = useState("");
  const [previous, setPrevious] = useState<Grades | null>(null);
  const [busy, wait] = useState(false);
  function download() {
    try {
      const url = URL.createObjectURL(
        new Blob([encode(readProgress())], { type: "application/json" }),
      );
      const a = document.createElement("a");
      a.href = url;
      a.download =
        "astro-ak1-" + new Date().toISOString().slice(0, 19).replaceAll(":", "-") + ".json";
      a.click();
      setTimeout(() => URL.revokeObjectURL(url), 30000);
      setMessage(ui.backup.exported);
    } catch {
      setMessage(ui.backup.exportError);
    }
  }
  async function load(file: File) {
    wait(true);
    setPreview(null);
    setMessage("");
    try {
      if (file.size > 10 * 1024 * 1024) throw new Error(ui.backup.size);
      setPreview(decode(await file.text()));
    } catch (e) {
      setMessage(
        (e instanceof Error && !(e instanceof SyntaxError) && !(e instanceof DOMException)
          ? e.message
          : ui.backup.invalid) + ui.backup.unchanged,
      );
    } finally {
      wait(false);
    }
  }
  function apply(g: Grades, undo = false) {
    try {
      const old = ready ? readProgress() : null;
      localStorage.setItem(storageKey, JSON.stringify(g));
      setPrevious(undo ? null : old);
      onChange(g);
      setPreview(null);
      setMessage(undo ? ui.backup.restored : ui.backup.saved);
    } catch {
      setMessage(ui.backup.writeError);
    }
  }
  return (
    <section className="panel mx-auto max-w-2xl">
      <HardDrive />
      <h1>{ui.backup.title}</h1>
      <p>{ui.backup.description}</p>
      <h3>{ui.backup.local}</h3>
      <p>{ready ? summary(grades) : ui.backup.readError}</p>
      <div className="mt-4 grid gap-3 sm:grid-cols-2">
        <button className="primary !mt-0" disabled={!ready} onClick={download}>
          <Download size={18} />
          {ui.backup.download}
        </button>
        <input
          hidden
          ref={input}
          type="file"
          accept=".json,application/json"
          onChange={(e) => {
            const f = e.target.files?.[0];
            e.target.value = "";
            if (f) void load(f);
          }}
        />
        <button
          className="account justify-center"
          disabled={busy}
          onClick={() => input.current?.click()}
        >
          <Upload size={18} />
          {ui.backup.upload}
        </button>
      </div>
      {message && <output className="notice block">{message}</output>}
      {preview && (
        <motion.div
          initial={quiet ? false : { opacity: 0, y: -6 }}
          animate={{ opacity: 1, y: 0 }}
          className="notice"
        >
          <b>{ui.backup.date(preview.date)}</b>
          <p>{summary(preview.grades)}</p>
          <p className="mt-3">{ui.backup.warning}</p>
          <button className="primary" onClick={() => apply(preview.grades)}>
            {ui.backup.replace}
          </button>
          <button className="mt-4" onClick={() => setPreview(null)}>
            {ui.backup.cancel}
          </button>
        </motion.div>
      )}
      {previous && !preview && (
        <button className="mt-4" onClick={() => apply(previous, true)}>
          <Undo2 size={16} />
          {ui.backup.undo}
        </button>
      )}
      {ready && !preview && Object.keys(grades).length > 0 && (
        <button
          className="mt-8 text-sm text-rose-300"
          onClick={() => {
            if (confirm(ui.backup.confirm)) apply({});
          }}
        >
          {ui.backup.clear}
        </button>
      )}
    </section>
  );
}
