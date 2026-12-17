import { Maximize, X } from "lucide-react";
import { useReducedMotion } from "motion/react";
import { createContext, useRef, useState, type ReactNode } from "react";
import { createPortal } from "react-dom";

import { ui } from "../i18n";

export const ReturnToTask = createContext<(() => void) | null>(null);

export default function Cinema({ title, children }: { title: string; children: ReactNode }) {
  const [open, setOpen] = useState(false);
  const trigger = useRef<HTMLButtonElement>(null);
  const quiet = useReducedMotion();
  const modal = useRef<HTMLDialogElement | null>(null);
  function close(selected = false) {
    const dialog = modal.current;
    if (!dialog || dialog.dataset.closing) return;
    if (quiet) return dialog.close();
    dialog.dataset.closing = "true";
    const delay = selected ? 200 : 0;
    transitionScene(dialog, true, delay);
    const fade = dialog.animate([{ opacity: 1 }, { opacity: 0 }], {
      delay,
      duration: 280,
      fill: "forwards",
    });
    fade.onfinish = () => dialog.close();
  }
  function show(dialog: HTMLDialogElement | null) {
    modal.current = dialog;
    if (!dialog || dialog.open) return;
    dialog.showModal();
    transitionScene(dialog, false, 0);
  }
  function transitionScene(dialog: HTMLDialogElement, leaving: boolean, delay: number) {
    const source = trigger.current?.closest(".sky, .field-viewport");
    const scene = dialog.querySelector(".cinema-scene");
    if (!source || !scene || quiet) return;
    const a = source.getBoundingClientRect();
    const b = scene.getBoundingClientRect();
    const x = a.left + a.width / 2 - b.width / 2;
    const y = a.top + a.height / 2 - b.height / 2;
    const scale = Math.min(0.9, a.width / b.width, a.height / b.height);
    scene.animate(
      [
        { transform: `translate(${x}px, ${y}px) scale(${scale})`, opacity: 0.35 },
        { transform: "none", opacity: 1 },
      ],
      {
        duration: leaving ? 280 : 480,
        delay,
        direction: leaving ? "reverse" : "normal",
        easing: leaving ? "ease-out" : "cubic-bezier(.22,1,.36,1)",
      },
    );
  }
  return (
    <>
      <button
        type="button"
        ref={trigger}
        className="cinema-open"
        title={ui.sky.expand}
        aria-label={ui.sky.expand}
        aria-haspopup="dialog"
        onClick={() => setOpen(true)}
      >
        <Maximize size={17} aria-hidden="true" />
      </button>
      {open &&
        createPortal(
          <dialog
            ref={show}
            className="cinema"
            aria-label={title}
            onCancel={(e) => {
              e.preventDefault();
              close();
            }}
            onClose={() => setOpen(false)}
          >
            <div className="cinema-top">
              <h2>{title}</h2>
              <button
                type="button"
                title={ui.sky.close}
                aria-label={ui.sky.close}
                onClick={() => close()}
              >
                <X size={20} aria-hidden="true" />
              </button>
            </div>
            <div className="cinema-scene">
              <ReturnToTask value={() => close(true)}>{children}</ReturnToTask>
            </div>
          </dialog>,
          document.body,
        )}
    </>
  );
}
