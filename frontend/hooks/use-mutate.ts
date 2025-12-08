// hooks/useMutate.ts
import { useState } from "react";
import useToast from "./use-toast";
import { ApiResponse } from "@/types/api";
import { AxiosError } from "axios";

export interface UseMutationConfig {
  showSuccessToast?: boolean;
  showErrorToast?: boolean;
}

export function useMutate<T = unknown>(config: UseMutationConfig = {}) {
  const { showSuccessToast = true, showErrorToast = true } = config;
  const showToast = useToast();
  const [isLoading, setIsLoading] = useState<boolean>(false);
  const [error, setError] = useState<string | null>(null);
  const [data, setData] = useState<ApiResponse<T> | null>(null);

  const mutate = async (
    endpoint: () => Promise<ApiResponse<T>>,
    options?: {
      onSuccess?: (data: ApiResponse<T>) => void;
      onError?: (error: AxiosError) => void;
      successMessage?: string;
      errorMessage?: string;
      showSuccessToast?: boolean;
      showErrorToast?: boolean;
    }
  ): Promise<ApiResponse<T> | void> => {
    setIsLoading(true);
    setError(null);
    setData(null);

    const shouldShowSuccess = options?.showSuccessToast ?? showSuccessToast;
    const shouldShowError = options?.showErrorToast ?? showErrorToast;

    try {
      const res = await endpoint();
      setData(res);

      if (shouldShowSuccess) {
        showToast({
          type: "success",
          message:
            options?.successMessage || "Operation completed successfully!",
          timer: 3000,
          position: "top-right",
        });
      }

      options?.onSuccess?.(res);
      return res;
    } catch (err) {
      // Type-safe error handling
      let errorMessage = "An error occurred";

      if (err instanceof AxiosError) {
        errorMessage = err.response?.data?.message || err.message;
        setError(errorMessage);
      } else if (err instanceof Error) {
        errorMessage = err.message;
        setError(errorMessage);
      } else {
        setError(String(err));
      }

      if (shouldShowError) {
        showToast({
          type: "error",
          message: options?.errorMessage || errorMessage,
          timer: 3000,
          position: "top-right",
        });
      }

      options?.onError?.(err as AxiosError);
      throw err;
    } finally {
      setIsLoading(false);
    }
  };

  return {
    mutate,
    isLoading,
    error,
    data,
    reset: () => {
      setError(null);
      setData(null);
    },
  };
}
