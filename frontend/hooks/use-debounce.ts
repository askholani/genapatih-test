import { useState, useCallback } from "react";

export const useDebounce = (callback: Function, delay: number) => {
  const [timer, setTimer] = useState<NodeJS.Timeout | null>(null);

  const debouncedCallback = useCallback(
    (value: string) => {
      if (timer) clearTimeout(timer);
      const newTimer = setTimeout(() => {
        callback(value);
      }, delay);
      setTimer(newTimer);
    },
    [callback, timer, delay]
  );

  return debouncedCallback;
};
