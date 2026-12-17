"use client";
import { X } from "lucide-react";
import { AnimatePresence, motion, useReducedMotion } from "motion/react";
import Link from "next/link";
import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useRef,
  useState,
  type ReactNode,
} from "react";

import { ui } from "../../i18n";

export type ToastOptions = {
  title: string;
  caption?: string;
  icon?: ReactNode;
  href?: string;
  duration?: number;
};
type Entry = ToastOptions & { id: number };
type Notify = (options: ToastOptions) => () => void;
const ToastContext = createContext<Notify | null>(null);
export function useToast() {
  const notify = useContext(ToastContext);
  if (!notify) throw new Error("useToast requires ToastProvider");
  return notify;
}
export function ToastProvider({ children }: { children: ReactNode }) {
  const sequence = useRef(0);
  const [queue, setQueue] = useState<Entry[]>([]);
  const dismiss = useCallback(
    (id: number) => setQueue((items) => items.filter((item) => item.id !== id)),
    [],
  );
  const notify = useCallback<Notify>(
    (options) => {
      const id = ++sequence.current;
      setQueue((items) => [...items, { ...options, id }]);
      return () => dismiss(id);
    },
    [dismiss],
  );
  const current = queue[0];
  return (
    <ToastContext value={notify}>
      {children}
      <div className="toast-region" aria-live="polite" aria-atomic="true">
        <AnimatePresence mode="wait">
          {current && <Toast key={current.id} item={current} dismiss={dismiss} />}
        </AnimatePresence>
      </div>
    </ToastContext>
  );
}
function Toast({ item, dismiss }: { item: Entry; dismiss: (id: number) => void }) {
  const quiet = useReducedMotion();
  const [hover, setHover] = useState(false);
  const [focus, setFocus] = useState(false);
  const remaining = useRef(item.duration ?? 6500);
  useEffect(() => {
    if (hover || focus || item.duration === 0) return undefined;
    const start = performance.now();
    const timer = setTimeout(() => dismiss(item.id), remaining.current);
    return () => {
      clearTimeout(timer);
      remaining.current -= performance.now() - start;
    };
  }, [hover, focus, item, dismiss]);
  const content = (
    <>
      {item.icon}
      <span>
        {item.caption && <small>{item.caption}</small>}
        {item.title}
      </span>
    </>
  );
  return (
    <motion.div
      className="toast"
      initial={{ opacity: 0, y: quiet ? 0 : 10 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, y: quiet ? 0 : 6 }}
      transition={{ duration: quiet ? 0 : 0.18 }}
      onMouseEnter={() => setHover(true)}
      onMouseLeave={() => setHover(false)}
      onFocus={() => setFocus(true)}
      onBlur={(e) => {
        if (!e.currentTarget.contains(e.relatedTarget)) setFocus(false);
      }}
    >
      {item.href ? (
        <Link className="toast-content" href={item.href} onClick={() => dismiss(item.id)}>
          {content}
        </Link>
      ) : (
        <div className="toast-content">{content}</div>
      )}
      <button type="button" aria-label={ui.feedback.close} onClick={() => dismiss(item.id)}>
        <X size={16} />
      </button>
    </motion.div>
  );
}
