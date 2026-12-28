"use client";
import { useEffectEvent, useEffect, useRef } from "react";
import { X } from "lucide-react";
import styles from "./Hunter.module.css";

export function HunterDialog({ title, onClose, children }: {
  title: string; onClose: () => void; children: React.ReactNode;
}) {
  const ref = useRef<HTMLDialogElement>(null);
  const close = useEffectEvent(onClose);
  useEffect(() => {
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
  return <dialog className={styles.dialog} ref={ref} aria-labelledby="hunter-dialog-title"
    onCancel={e => { e.preventDefault(); onClose(); }}
    onClick={e => { if (e.target === e.currentTarget) onClose(); }}>
    <div className={styles.sheet}>
      <header>
        <h2 id="hunter-dialog-title">{title}</h2>
        <button aria-label="Fechar" onClick={onClose}><X size={22} /></button>
      </header>
      {children}
    </div>
  </dialog>;
}
