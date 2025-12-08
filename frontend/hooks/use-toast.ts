"use client";
import { useCallback, useState, useEffect } from "react";
import Swal, { SweetAlertPosition, SweetAlertIcon } from "sweetalert2";

interface Toast {
  id: number;
  Toast: typeof Swal;
}

interface ToastOptions {
  message: string;
  type?: SweetAlertIcon;
  position?: SweetAlertPosition;
  timer?: number;
  iconColor?: string;
  customClass?: string;
  onOpen?: (toast: HTMLElement) => void;
  onClose?: (result: unknown) => void;
}

const useToast = () => {
  const [toasts, setToasts] = useState<Toast[]>([]);

  const removeToast = (id: number) => {
    setToasts((prevToasts) => prevToasts.filter((toast) => toast.id !== id));
  };

  useEffect(() => {
    return () => setToasts([]);
  }, []);

  return useCallback(
    ({
      message,
      type = "success",
      position = "bottom-right",
      timer = 3000,
      iconColor,
      customClass,
      onOpen,
      onClose,
    }: ToastOptions) => {
      const listCustomClass = [
        { type: "success", customClass: "success-toast" },
        { type: "error", customClass: "error-toast" },
        { type: "info", customClass: "info-toast" },
        { type: "warning", customClass: "warning-toast" },
      ];

      const defaultCustomClass = listCustomClass.find(
        (item) => item.type === type
      )?.customClass;
      const finalCustomClass = customClass || defaultCustomClass;
      const defaultIconColors: Record<string, string> = {
        success: "#2BA745",
        error: "#FF0000",
        info: "#007BFF",
        warning: "#FFC107",
      };

      const selectedIconColor = iconColor || defaultIconColors[type as string];

      const id = Date.now();

      // Use functional update to avoid dependency on toasts
      let offset = 10;
      setToasts((prevToasts) => {
        offset = 10 + prevToasts.length * 80;
        return prevToasts;
      });
      const positionMap: Record<string, Record<string, string>> = {
        "top-end": { top: `${offset}px`, right: "10px" },
        "top-start": { top: `${offset}px`, left: "10px" },
        "bottom-end": { bottom: `${offset}px`, right: "10px" },
        "bottom-start": { bottom: `${offset}px`, left: "10px" },
      };
      const adjustedPosition = positionMap[position] || {};

      const Toast = Swal.mixin({
        toast: true,
        position,
        iconColor: selectedIconColor,
        showConfirmButton: false,
        timer,
        timerProgressBar: true,
        customClass: finalCustomClass ? { popup: finalCustomClass } : undefined,
        didOpen: (toast) => {
          Object.assign(toast.style, adjustedPosition);
          if (onOpen) {
            onOpen(toast);
          }
          toast.onmouseenter = Swal.stopTimer;
          toast.onmouseleave = Swal.resumeTimer;
        },
      });

      setToasts((prevToasts) => [...prevToasts, { id, Toast }]);

      Toast.fire({
        html: message,
        icon: type,
        customClass: { popup: "" },
        showCloseButton: true,
      }).then((result) => {
        removeToast(id);
        if (onClose) {
          onClose(result);
        }
      });
    },
    [] // Remove toasts dependency to make the callback stable
  );
};

export default useToast;
