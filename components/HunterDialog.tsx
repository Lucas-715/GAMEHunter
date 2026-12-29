"use client";
import { useEffectEvent, useLayoutEffect, useRef, useId } from "react";
import { X } from "lucide-react";
import styles from "./Hunter.module.css";

export function ModalSurface({ labelledBy, onClose, children, className }: {
  labelledBy: string; onClose: () => void; children: React.ReactNode; className?: string;
}) {
  const ref = useRef<HTMLDialogElement>(null);
  const close = useEffectEvent(onClose);
  useLayoutEffect(() => {
    const dialog = ref.current!;
    dialog.showModal();
    function escape(event: KeyboardEvent) {
      if (event.key === "Escape" && dialog.open) {
        event.preventDefault();
        close();
      }
    }
    window.addEventListener("keydown", escape);
    return () => {
      window.removeEventListener("keydown", escape);
      dialog.close();
    };
  }, []);
  return <dialog className={className ?? styles.dialog} ref={ref} aria-labelledby={labelledBy}
    onCancel={e => { e.preventDefault(); onClose(); }}
    onClick={e => { if (e.target === e.currentTarget) onClose(); }}>
    {children}
  </dialog>;
}

export function HunterDialog({ title, onClose, children }: {
  title: string; onClose: () => void; children: React.ReactNode;
}) {
  const titleId = useId();
  return <ModalSurface labelledBy={titleId} onClose={onClose}>
    <div className={styles.sheet}>
      <header>
        <h2 id={titleId}>{title}</h2>
        <button aria-label="Fechar" onClick={onClose}><X size={22} /></button>
      </header>
      {children}
    </div>
  </ModalSurface>;
}
