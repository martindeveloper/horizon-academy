"use client";
import { X } from "lucide-react";
import { AnimatePresence, motion, useIsPresent, useReducedMotion } from "motion/react";
import { useLayoutEffect, useRef, useSyncExternalStore, type ReactNode } from "react";
import { createPortal } from "react-dom";

import { ui } from "../../i18n";

export type ModalProps = {
  open: boolean;
  onClose: () => void;
  label: string;
  children: ReactNode;
  className?: string;
  fullscreen?: boolean;
  closeLabel?: string;
  onAfterClose?: () => void;
};
const subscribe = () => () => {};
const client = () => true;
const server = () => false;

// Keep the native dialog in the top layer until both exit animations finish.
export default function Modal({ open, onAfterClose, ...props }: ModalProps) {
  const mounted = useSyncExternalStore(subscribe, client, server);
  return mounted
    ? createPortal(
        <AnimatePresence onExitComplete={onAfterClose}>
          {open && <Layer key="dialog" {...props} />}
        </AnimatePresence>,
        document.body,
      )
    : null;
}
function Layer({
  onClose,
  label,
  children,
  className = "",
  fullscreen = false,
  closeLabel = ui.feedback.close,
}: Omit<ModalProps, "open" | "onAfterClose">) {
  const ref = useRef<HTMLDialogElement>(null);
  const backdrop = useRef(false);
  const present = useIsPresent();
  const quiet = useReducedMotion();
  useLayoutEffect(() => {
    const dialog = ref.current!;
    dialog.showModal();
    dialog.querySelector<HTMLElement>("[data-modal-focus]")?.focus({ preventScroll: true });
    return () => dialog.close();
  }, []);
  const still = quiet || fullscreen;
  return (
    <motion.dialog
      ref={ref}
      aria-label={label}
      className="modal-layer"
      data-fullscreen={fullscreen}
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      transition={{ duration: quiet ? 0 : fullscreen ? 0.28 : present ? 0.22 : 0.17 }}
      onCancel={(e) => {
        e.preventDefault();
        if (present) onClose();
      }}
      onPointerDown={(e) => {
        backdrop.current = e.target === e.currentTarget;
      }}
      onClick={(e) => {
        if (present && backdrop.current && e.target === e.currentTarget) onClose();
        backdrop.current = false;
      }}
    >
      <motion.div
        inert={!present}
        className={"modal-panel " + className}
        initial={still ? false : { y: 18, scale: 0.96 }}
        animate={{ y: 0, scale: 1 }}
        exit={still ? {} : { y: 10, scale: 0.975 }}
        transition={{ duration: present ? 0.31 : 0.17, ease: [0.22, 1, 0.36, 1] }}
      >
        <button
          type="button"
          className="modal-close"
          aria-label={closeLabel}
          title={closeLabel}
          onClick={onClose}
        >
          <X size={19} aria-hidden="true" />
        </button>
        {children}
      </motion.div>
    </motion.dialog>
  );
}
