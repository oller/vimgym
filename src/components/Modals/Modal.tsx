import type { PropsWithChildren } from "react";
import { useEffect, useRef } from "react";
import { cn } from "../../utils/cn";
import { CloseIcon } from "../icons/CloseIcon";

type ModalProps = {
  isOpen?: boolean; // Optional if controlled conditionally in parent
  onClose?: () => void;
  className?: string;
  showCloseButton?: boolean;
  ariaLabelledBy?: string;
  ariaDescribedBy?: string;
};

export const Modal = ({
  isOpen = true,
  onClose,
  children,
  className,
  showCloseButton = true,
  ariaLabelledBy,
  ariaDescribedBy,
}: PropsWithChildren<ModalProps>) => {
  const dialogRef = useRef<HTMLDialogElement>(null);

  useEffect(() => {
    if (!isOpen) return;
    const dialog = dialogRef.current;
    if (!dialog) return;

    dialog.setAttribute("closedby", onClose ? "any" : "none");

    if (!dialog.open && typeof dialog.showModal === "function") {
      dialog.showModal();
    }

    const handleClose = () => {
      onClose?.();
    };

    const handleCancel = (e: Event) => {
      if (!onClose) {
        e.preventDefault();
      }
    };

    dialog.addEventListener("close", handleClose);
    dialog.addEventListener("cancel", handleCancel);

    // Safari fallback for closedby="any" light dismiss outside dialog bounds
    let cleanupLightDismiss: (() => void) | undefined;
    if (onClose && !("closedBy" in HTMLDialogElement.prototype)) {
      let pointerDownOutside = false;
      const isOutsideRect = (e: PointerEvent) => {
        const rect = dialog.getBoundingClientRect();
        return (
          e.clientX < rect.left ||
          e.clientX > rect.right ||
          e.clientY < rect.top ||
          e.clientY > rect.bottom
        );
      };
      const onPointerDown = (e: PointerEvent) => {
        pointerDownOutside = e.target === dialog && isOutsideRect(e);
      };
      const onPointerUp = (e: PointerEvent) => {
        if (pointerDownOutside && e.target === dialog && isOutsideRect(e)) {
          dialog.close();
        }
        pointerDownOutside = false;
      };
      dialog.addEventListener("pointerdown", onPointerDown);
      dialog.addEventListener("pointerup", onPointerUp);
      cleanupLightDismiss = () => {
        dialog.removeEventListener("pointerdown", onPointerDown);
        dialog.removeEventListener("pointerup", onPointerUp);
      };
    }

    return () => {
      dialog.removeEventListener("close", handleClose);
      dialog.removeEventListener("cancel", handleCancel);
      cleanupLightDismiss?.();
      if (dialog.open && typeof dialog.close === "function") {
        dialog.close();
      }
    };
  }, [isOpen, onClose]);

  if (!isOpen) return null;

  const handleCloseClick = () => {
    const dialog = dialogRef.current;
    if (dialog?.open && typeof dialog.close === "function") {
      dialog.close();
    } else {
      onClose?.();
    }
  };

  return (
    <dialog
      aria-describedby={ariaDescribedBy}
      aria-labelledby={ariaLabelledBy}
      className={cn(
        "app-modal m-auto w-[calc(100%-2rem)] max-w-lg bg-tokyo-night-storm border border-gray-700 rounded-lg shadow-xl p-6 text-white overflow-hidden",
        className,
      )}
      ref={dialogRef}
    >
      {showCloseButton && onClose && (
        <button
          aria-label="Close"
          className="cursor-pointer absolute top-4 right-4 text-gray-400 hover:text-white transition-colors z-10 rounded-sm focus-visible:outline-2 focus-visible:outline-tokyo-night-sapphire"
          onClick={handleCloseClick}
          type="button"
        >
          <CloseIcon height={20} width={20} />
        </button>
      )}
      {children}
    </dialog>
  );
};
