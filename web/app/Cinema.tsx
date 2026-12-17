import { Maximize } from "lucide-react";
import { motion, useReducedMotion } from "motion/react";
import { createContext, useState, useEffect, useRef, type ReactNode } from "react";

import { ui } from "../i18n";
import Modal from "./ui/Modal";

export const ReturnToTask = createContext<(() => void) | null>(null);
export default function Cinema({ title, children }: { title: string; children: ReactNode }) {
  const [origin, setOrigin] = useState<{ x: number; y: number; scale: number } | null>(null);
  const timer = useRef<ReturnType<typeof setTimeout> | null>(null);
  const quiet = useReducedMotion();
  useEffect(
    () => () => {
      if (timer.current) clearTimeout(timer.current);
    },
    [],
  );
  function close() {
    if (timer.current) clearTimeout(timer.current);
    timer.current = null;
    setOrigin(null);
  }
  function selected() {
    if (quiet) return close();
    if (!timer.current) timer.current = setTimeout(close, 200);
  }
  return (
    <>
      <button
        type="button"
        className="cinema-open"
        title={ui.sky.expand}
        aria-label={ui.sky.expand}
        aria-haspopup="dialog"
        onClick={(e) => {
          const a = (
            e.currentTarget.closest(".sky, .field-viewport") ?? e.currentTarget
          ).getBoundingClientRect();
          setOrigin({
            x: a.left + a.width / 2 - innerWidth / 2,
            y: a.top + a.height / 2 - innerHeight / 2,
            scale: Math.min(0.9, a.width / innerWidth, a.height / innerHeight),
          });
        }}
      >
        <Maximize size={17} aria-hidden="true" />
      </button>
      <Modal
        open={!!origin}
        className="cinema"
        fullscreen
        label={title}
        closeLabel={ui.sky.close}
        onClose={close}
      >
        <div className="cinema-top">
          <h2>{title}</h2>
        </div>
        <motion.div
          className="cinema-scene"
          initial={quiet ? false : { ...origin, opacity: 0.35 }}
          animate={{ x: 0, y: 0, scale: 1, opacity: 1 }}
          transition={{ duration: quiet ? 0 : 0.48, ease: [0.22, 1, 0.36, 1] }}
          exit={
            quiet
              ? {}
              : { ...origin, opacity: 0.35, transition: { duration: 0.28, ease: "easeOut" } }
          }
        >
          <ReturnToTask value={selected}>{children}</ReturnToTask>
        </motion.div>
      </Modal>
    </>
  );
}
