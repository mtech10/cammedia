import { useEffect } from "react";

function Modal({
  isOpen,
  onClose,
  title,
  children,
  size = "md",
  closeOnOverlay = true,
  bare = false,
}) {
  const sizes = {
    sm: "max-w-sm",
    md: "max-w-lg",
    lg: "max-w-2xl",
    xl: "max-w-4xl",
    full: "max-w-6xl",
  };

  useEffect(() => {
    if (!isOpen) return;

    const handleKeyDown = (event) => {
      if (event.key === "Escape") {
        onClose();
      }
    };

    document.addEventListener("keydown", handleKeyDown);

    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";

    return () => {
      document.removeEventListener("keydown", handleKeyDown);
      document.body.style.overflow = previousOverflow;
    };
  }, [isOpen, onClose]);

  if (!isOpen) return null;

  const handleOverlayClick = (event) => {
    if (closeOnOverlay && event.target === event.currentTarget) {
      onClose();
    }
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/75 p-4 backdrop-blur-sm"
      onClick={handleOverlayClick}
    >
      {bare ? (
        <div
          role="dialog"
          aria-modal="true"
          aria-label={title}
          className="relative flex max-h-[90vh] w-[90vw] max-w-4xl items-center justify-center overflow-y-auto"
        >
          {children}
          <button
            type="button"
            onClick={onClose}
            aria-label="Close announcement"
            className="absolute right-2 top-2 flex h-10 w-10 items-center justify-center rounded-full bg-black/60 text-2xl text-white transition-colors hover:bg-black/80"
          >
            &times;
          </button>
        </div>
      ) : (
        <div
          role="dialog"
          aria-modal="true"
          aria-labelledby="modal-title"
          className={`relative w-full ${sizes[size] || sizes.md} max-h-[85vh] overflow-y-auto rounded-2xl border border-brand-border bg-brand-surface shadow-2xl animate-in fade-in zoom-in-95 duration-200`}
        >
          <div className="flex items-center justify-between border-b border-brand-border px-5 py-4">
            <h2
              id="modal-title"
              className="text-lg font-semibold text-brand-white"
            >
              {title}
            </h2>

            <button
              type="button"
              onClick={onClose}
              aria-label="Close modal"
              className="flex h-8 w-8 items-center justify-center rounded-lg text-xl text-brand-muted transition-colors hover:bg-brand-card hover:text-brand-white"
            >
              &times;
            </button>
          </div>

          <div className="p-5">{children}</div>
        </div>
      )}
    </div>
  );
}

export default Modal;
