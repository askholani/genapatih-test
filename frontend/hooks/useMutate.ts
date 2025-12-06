// hooks/useMutate.ts
import { useState } from "react";
import useToast from "./useToast";
import { ApiResponse } from "@/types/api";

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
      onError?: (error: unknown) => void;
      successMessage?: string;
      errorMessage?: string;
      showSuccessToast?: boolean;
      showErrorToast?: boolean;
    }
  ): Promise<ApiResponse<T>> => {
    setIsLoading(true);
    setError(null);

    try {
      const res = await endpoint();
      setData(res);

      if (showSuccessToast) {
        showToast({
          type: "success",
          message:
            options?.successMessage || "Operation completed successfully!",
          timer: 3000,
          position: "top-right",
        });
      }

      if (options?.onSuccess) {
        options.onSuccess(res);
      }

      return res;
    } catch (err) {
      setError(err instanceof Error ? err.message : String(err));

      if (showErrorToast) {
        showToast({
          type: "error",
          message:
            err instanceof Error
              ? err.message
              : String(err) || options?.errorMessage || "An error occurred",
          timer: 3000,
          position: "top-right",
        });
      }

      if (options?.onError) {
        options.onError(err);
      }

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
