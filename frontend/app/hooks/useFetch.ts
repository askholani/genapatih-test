import { useEffect, useState, DependencyList } from "react";
import useToast from "./useToast";
import { AxiosError, AxiosResponse } from "axios";

interface Pagination {
  currentPage?: number;
  totalPages?: number;
  totalItems?: number;
  itemsPerPage?: number;
  [key: string]: unknown;
}

interface ApiResponse<T = unknown> {
  data?: {
    data?: T;
    pagination?: Pagination;
    [key: string]: unknown;
  };
  [key: string]: unknown;
}

interface UseFetchOptions<TData = unknown, TFormatted = TData> {
  endpoint: (
    options: Record<string, unknown>
  ) => Promise<AxiosResponse<ApiResponse<TData>>>;
  options?: Record<string, unknown>;
  dependencyArray?: DependencyList;
  onSuccess?: (res: AxiosResponse<ApiResponse<TData>>) => void | Promise<void>;
  showSuccessToast?: boolean;
  showErrorToast?: boolean;
  formatData?: (data: TData | null) => TFormatted;
  enabled?: boolean;
}

interface UseFetchReturn<TData = unknown> {
  data: TData | null;
  res: AxiosResponse<ApiResponse<TData>> | null;
  pagination: Pagination;
  isLoading: boolean;
  error: string | null;
  setData: React.Dispatch<React.SetStateAction<TData | null>>;
  setPagination: React.Dispatch<React.SetStateAction<Pagination>>;
  setIsLoading: React.Dispatch<React.SetStateAction<boolean>>;
  setError: React.Dispatch<React.SetStateAction<string | null>>;
  refetch: (optionsOverride?: Record<string, unknown>) => Promise<void>;
}

export function useFetch<TData = unknown, TFormatted = TData>({
  endpoint,
  options = {},
  dependencyArray = [],
  onSuccess,
  showSuccessToast = false,
  showErrorToast = false,
  formatData,
  enabled = true,
}: UseFetchOptions<TData, TFormatted>): UseFetchReturn<TFormatted | TData> {
  const showToast = useToast();

  const [data, setData] = useState<TFormatted | TData | null>(null);
  const [pagination, setPagination] = useState<Pagination>({});
  const [res, setRes] = useState<AxiosResponse<ApiResponse<TData>> | null>(
    null
  );
  const [isLoading, setIsLoading] = useState<boolean>(true);
  const [error, setError] = useState<string | null>(null);

  const refetch = async (
    optionsOverride: Record<string, unknown> = {}
  ): Promise<void> => {
    setIsLoading(true);
    setError(null);

    try {
      const response = await endpoint({ ...options, ...optionsOverride });

      setPagination(response?.data?.pagination || {});
      setRes(response);

      if (onSuccess) await onSuccess(response);

      if (formatData) {
        const formattedData = formatData(
          (response?.data?.data as TData) || null
        );
        setData(formattedData);
      } else {
        setData((response?.data?.data as TData) || null);
      }

      if (showSuccessToast) {
        showToast({ type: "success", message: "Data berhasil dimuat" });
      }
    } catch (err) {
      const error = err as AxiosError<{ data?: string; message?: string }>;
      let message = "";

      if (error?.response) {
        message = `Server Error: ${
          error.response.data?.data ||
          error.response.data?.message ||
          "Terjadi kesalahan"
        }`;
      } else if (error?.request) {
        message = `No Response: Tidak dapat terhubung ke server`;
      } else {
        message = `Error: ${error?.message || "Terjadi kesalahan"}`;
      }

      setError(message);

      if (showErrorToast) {
        showToast({ type: "error", message });
      }
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    if (!enabled) {
      setIsLoading(false);
      return;
    }

    refetch();
  }, dependencyArray);

  return {
    data,
    res,
    pagination,
    isLoading,
    error,
    setData,
    setPagination,
    setIsLoading,
    setError,
    refetch,
  };
}
