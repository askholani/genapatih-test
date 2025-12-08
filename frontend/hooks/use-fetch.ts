import {
  useEffect,
  useState,
  useCallback,
  DependencyList,
  useMemo,
} from "react";
import useToast from "./use-toast";
import { AxiosError } from "axios";
import { ApiResponseUnion, Pagination } from "@/types/api";

type ApiData<T> = T | T[];

interface UseFetchOptions<TData = unknown, TFormatted = TData> {
  endpoint: (
    options?: Record<string, unknown>
  ) => Promise<ApiResponseUnion<TData>>;
  options?: Record<string, unknown>;
  dependencyArray?: DependencyList;
  onSuccess?: (res: ApiResponseUnion<TData>) => void | Promise<void>;
  showSuccessToast?: boolean;
  showErrorToast?: boolean;
  formatData?: (data: ApiData<TData> | null) => TFormatted;
  enabled?: boolean;
}

interface UseFetchReturn<TData = unknown, TFormatted = TData> {
  data: ApiData<TData> | null;
  formattedData: TFormatted | null;
  res: ApiResponseUnion<TData> | null;
  pagination: Pagination | null;
  isLoading: boolean;
  error: string | null;
  setData: React.Dispatch<React.SetStateAction<ApiData<TData> | null>>;
  setPagination: React.Dispatch<React.SetStateAction<Pagination | null>>;
  setIsLoading: React.Dispatch<React.SetStateAction<boolean>>;
  setError: React.Dispatch<React.SetStateAction<string | null>>;
  refetch: (optionsOverride?: Record<string, unknown>) => Promise<void>;

  isPaginated: boolean;
  dataArray: TData[] | null;
  dataSingle: TData | null;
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
}: UseFetchOptions<TData, TFormatted>): UseFetchReturn<TData, TFormatted> {
  const showToast = useToast();

  // Memoize options to prevent unnecessary re-renders
  const memoizedOptions = useMemo(() => options, [JSON.stringify(options)]);

  const [data, setData] = useState<ApiData<TData> | null>(null);
  const [formattedData, setFormattedData] = useState<TFormatted | null>(null);
  const [pagination, setPagination] = useState<Pagination | null>(null);
  const [res, setRes] = useState<ApiResponseUnion<TData> | null>(null);
  const [isLoading, setIsLoading] = useState<boolean>(true);
  const [error, setError] = useState<string | null>(null);

  const extractDataFromResponse = useCallback(
    (
      response: ApiResponseUnion<TData>
    ): {
      data: ApiData<TData> | null;
      pagination: Pagination | null;
    } => {
      // FIX: response IS the ApiResponseUnion, not an object with .data
      // For paginated response
      if ("pagination" in response && response.pagination) {
        return {
          data: response.data, // This is TData[]
          pagination: response.pagination,
        };
      }

      // For single item response
      return {
        data: response.data, // This is TData
        pagination: null,
      };
    },
    []
  );

  const refetch = useCallback(
    async (optionsOverride: Record<string, unknown> = {}): Promise<void> => {
      setIsLoading(true);
      setError(null);
      setPagination(null);

      try {
        const response = await endpoint({
          ...memoizedOptions,
          ...optionsOverride,
        });

        setRes(response);

        const { data: extractedData, pagination: extractedPagination } =
          extractDataFromResponse(response);

        setData(extractedData);
        setPagination(extractedPagination);

        if (formatData) {
          const formatted = formatData(extractedData);
          setFormattedData(formatted);
        } else {
          setFormattedData(null);
        }

        if (onSuccess) await onSuccess(response);

        if (showSuccessToast) {
          showToast({
            type: "success",
            message: response.message || "Data berhasil dimuat",
          });
        }
      } catch (err) {
        const error = err as AxiosError<ApiResponseUnion<TData>>;
        let message = "";

        if (error?.response) {
          const errorData = error.response.data;
          message = `Server Error: ${
            errorData.message || errorData.data || "Terjadi kesalahan"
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
    },
    [
      endpoint,
      memoizedOptions,
      extractDataFromResponse,
      formatData,
      onSuccess,
      showSuccessToast,
      showErrorToast,
      showToast,
    ]
  );

  useEffect(() => {
    if (!enabled) {
      setIsLoading(false);
      return;
    }

    refetch();
  }, [enabled, refetch, ...dependencyArray]);

  const isPaginated = pagination !== null;
  const dataArray = Array.isArray(data) ? data : null;
  const dataSingle = !Array.isArray(data) ? data : null;

  return {
    data,
    formattedData,
    res,
    pagination,
    isLoading,
    error,
    setData,
    setPagination,
    setIsLoading,
    setError,
    refetch,
    isPaginated,
    dataArray,
    dataSingle,
  };
}
