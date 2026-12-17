import { Download, Upload, HardDrive, Undo2, Trash2, CircleCheck, CircleAlert } from "lucide-react";
import { motion, useReducedMotion } from "motion/react";
import { useRef, useState } from "react";

import { published } from "../content/catalog";
import { ui } from "../i18n/index.ts";
import { readProfile, encodeProfile, decodeProfile, replaceCourses, type Profile } from "./profile";
const names = (data: Profile) =>
  ui.profile.scopeLabel(
    published
      .filter((c) => Object.hasOwn(data, c.id))
      .map((c) => c.title)
      .join(", "),
  );
function Counts({ grades }: { grades: Profile }) {
  const list = Object.values(grades)
    .flatMap((g) => Object.values(g))
    .filter((r) => r.attempts);
  return (
    <dl className="backup-counts">
      <div>
        <dt>{ui.backup.tasks}</dt>
        <dd>{list.length}</dd>
      </div>
      <div>
        <dt>{ui.backup.attempts}</dt>
        <dd>{list.reduce((sum, r) => sum + r.attempts, 0)}</dd>
      </div>
    </dl>
  );
}
function focusCancel(node: HTMLButtonElement | null) {
  node?.focus();
}
export default function Backup({
  profile,
  course,
  onChange,
}: {
  profile: Profile;
  course: string;
  onChange: () => void;
}) {
  const [single, setSingle] = useState(false);
  const ids = published.map((c) => c.id);
  const scope = single ? [course] : ids;
  const grades = Object.fromEntries(scope.map((id) => [id, profile[id]]));
  const quiet = useReducedMotion();
  const input = useRef<HTMLInputElement>(null);
  const [preview, setPreview] = useState<ReturnType<typeof decodeProfile> | null>(null);
  const [message, setMessage] = useState("");
  const [previous, setPrevious] = useState<Profile | null>(null);
  const [busy, wait] = useState(false);
  const [clearing, setClearing] = useState(false);
  const clearButton = useRef<HTMLButtonElement>(null);
  const status = useRef<HTMLDivElement>(null);
  const success = [
    ui.backup.restored,
    ui.backup.saved,
    ui.backup.cleared,
    ui.backup.exported,
  ].includes(message);
  function cancelClear() {
    setClearing(false);
    requestAnimationFrame(() => clearButton.current?.focus());
  }
  function download() {
    try {
      const url = URL.createObjectURL(
        new Blob([encodeProfile(readProfile(scope))], { type: "application/json" }),
      );
      const a = document.createElement("a");
      a.href = url;
      a.download =
        "horizon-academy-" +
        (single ? course : "profile") +
        "-" +
        new Date().toISOString().slice(0, 19).replaceAll(":", "-") +
        ".json";
      a.click();
      setTimeout(() => URL.revokeObjectURL(url), 30000);
      setMessage(ui.backup.exported);
    } catch {
      setMessage(ui.backup.exportError);
    }
  }
  async function load(file: File) {
    setClearing(false);
    wait(true);
    setPreview(null);
    setMessage("");
    try {
      if (file.size > 10 * 1024 * 1024) throw new Error(ui.backup.size);
      setPreview(decodeProfile(await file.text(), scope));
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
  function apply(g: Profile, action: "import" | "clear" | "undo" = "import") {
    try {
      const old = readProfile(Object.keys(g));
      replaceCourses(g);
      setPrevious(action === "undo" ? null : old);
      onChange();
      setPreview(null);
      setClearing(false);
      setMessage(
        action === "undo"
          ? ui.backup.restored
          : action === "clear"
            ? ui.backup.cleared
            : ui.backup.saved,
      );
      requestAnimationFrame(() => status.current?.focus());
    } catch {
      setMessage(ui.backup.writeError);
    }
  }
  return (
    <section className="backup">
      <h2 className="storage-title">{ui.profile.title}</h2>
      <p>{ui.backup.description}</p>
      <div className="backup-card">
        <div className="backup-overview">
          <h2>
            <HardDrive size={19} aria-hidden="true" />
            {ids.length > 1 ? (
              <select
                aria-label={ui.profile.scope}
                value={single ? "single" : "all"}
                disabled={busy || !!preview || clearing}
                onChange={(e) => {
                  setSingle(e.target.value === "single");
                  setMessage("");
                  setPrevious(null);
                }}
              >
                <option value="all">{ui.profile.profile}</option>
                <option value="single">
                  {ui.profile.only(published.find((c) => c.id === course)!.code)}
                </option>
              </select>
            ) : (
              ui.profile.profile
            )}
          </h2>
          <Counts grades={grades} />
        </div>
        <div className="backup-actions">
          <button className="primary" onClick={download}>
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
            className="backup-secondary"
            disabled={busy}
            onClick={() => input.current?.click()}
          >
            <Upload size={18} />
            {ui.backup.upload}
          </button>
        </div>
      </div>
      {(message || (previous && !preview && !clearing)) && (
        <motion.div
          className="backup-status"
          ref={status}
          tabIndex={-1}
          initial={quiet ? false : { opacity: 0, y: -4 }}
          animate={{ opacity: 1, y: 0 }}
        >
          <output>
            {message &&
              (success ? (
                <CircleCheck size={17} aria-hidden="true" />
              ) : (
                <CircleAlert size={17} aria-hidden="true" />
              ))}
            {message}
          </output>
          {previous && !preview && !clearing && (
            <button onClick={() => apply(previous, "undo")}>
              <Undo2 size={16} aria-hidden="true" />
              {ui.backup.undo}
            </button>
          )}
        </motion.div>
      )}
      {preview && (
        <motion.div
          initial={quiet ? false : { opacity: 0, y: -6 }}
          animate={{ opacity: 1, y: 0 }}
          className="backup-card backup-preview"
        >
          <div className="backup-overview">
            <h2>{ui.backup.date(preview.date)}</h2>
            <Counts grades={preview.courses} />
          </div>
          <strong>{names(preview.courses)}</strong>
          <p className="mt-3">{ui.backup.warning}</p>
          <div className="backup-actions">
            <button className="primary" onClick={() => apply(preview.courses)}>
              {ui.backup.replace}
            </button>
            <button className="backup-secondary" onClick={() => setPreview(null)}>
              {ui.backup.cancel}
            </button>
          </div>
        </motion.div>
      )}
      {!preview &&
        !busy &&
        Object.values(grades).some((g) => Object.keys(g).length > 0) &&
        (clearing ? (
          <motion.div
            className="backup-confirm"
            aria-labelledby="clear-title"
            aria-describedby="clear-detail"
            onKeyDown={(e) => {
              if (e.key === "Escape") cancelClear();
            }}
            initial={quiet ? false : { opacity: 0, y: -5 }}
            animate={{ opacity: 1, y: 0 }}
          >
            <h2 id="clear-title">
              <Trash2 size={17} aria-hidden="true" />
              {ui.backup.confirm}
            </h2>
            <strong>{names(grades)}</strong>
            <p id="clear-detail">{ui.backup.clearDetail}</p>
            <div>
              <button ref={focusCancel} onClick={cancelClear}>
                {ui.backup.cancel}
              </button>
              <button
                className="backup-danger"
                onClick={() => apply(Object.fromEntries(scope.map((id) => [id, {}])), "clear")}
              >
                {ui.backup.delete}
              </button>
            </div>
          </motion.div>
        ) : (
          <button ref={clearButton} className="backup-clear" onClick={() => setClearing(true)}>
            <Trash2 size={15} aria-hidden="true" />
            {ui.backup.clear}
          </button>
        ))}
    </section>
  );
}
