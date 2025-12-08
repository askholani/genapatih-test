import { Response } from 'express';

interface ApiResponse<T = any> {
  success: boolean;
  statusCode: number;
  data: T | null;
  message: string | null;
  pagination?:
    | {
        page: number;
        limit: number;
        totalData: number;
        totalPage: number;
      }
    | any;
  bridgingResult?: any;
}

const response = <T = any>(
  res: Response,
  statusCode: number,
  status: boolean,
  result: T | null = null,
  message: string | null = null,
  pagination?: ApiResponse<T>['pagination'],
): void => {
  const printResult: ApiResponse<T> = {
    success: status,
    statusCode: statusCode,
    data: result || null,
    message: message || null,
  };

  if (pagination) {
    printResult.pagination = pagination;
  }

  res.status(statusCode).json(printResult);
};

export { response };
export type { ApiResponse };
