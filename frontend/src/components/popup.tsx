import { useEffect, type ReactNode } from "react";
import { createPortal } from "react-dom";

type PopupProps = {
  title: string;
  onClose: () => void;
  children: ReactNode;
  actions?: ReactNode;
};

export default function Popup({ title, onClose, children, actions }: PopupProps) {
  useEffect(() => {
    const onKey = (event: KeyboardEvent) => {
      if (event.key === "Escape") onClose();
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [onClose]);

  // Rendered at the end of <body>, so a popup opened from inside a card (or any other
  // component) isn't affected by that component's styles, tooltip or drag and drop
  return createPortal(
    <div
      className="popup-backdrop"
      onClick={onClose}
      // React events still bubble through portals: don't let a text drag in a form start a card drag
      onDragStart={(event) => event.stopPropagation()}
    >
      <div
        className="popup"
        role="dialog"
        aria-modal="true"
        aria-label={title}
        onClick={(event) => event.stopPropagation()}
      >
        <h2 className="popup__title">{title}</h2>
        {children}
        <div className="popup__actions">
          {actions ?? (
            <button type="button" className="btn" onClick={onClose}>
              OK
            </button>
          )}
        </div>
      </div>
    </div>,
    document.body,
  );
}
