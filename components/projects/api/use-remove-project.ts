import { useMutation } from 'convex/react';
import { useCallback, useMemo, useState } from 'react';

import { api } from '@/convex/_generated/api';
import { Id } from '@/convex/_generated/dataModel';

type RequestType = { id: Id<"projects"> }
type ResponseType = Id<"projects"> | null

export interface MutationOptions {
  onSuccess?: (data: ResponseType) => void;
  onError?: (error: Error) => void;
  onSettled?: () => void;
  throwError?: boolean;
}

type MutationStatus = "pending" | "error" | "success" | "settled" | null;

interface Result {
  mutate: (
    values: RequestType,
    options?: MutationOptions,
  ) => Promise<ResponseType | undefined>;
  data: ResponseType;
  error: Error | null;
  isError: boolean;
  isPending: boolean;
  isSuccess: boolean;
  isSettled: boolean;
}

export const useRemoveProject = (): Result => {
  const [data, setData] = useState<ResponseType>(null);
  const [error, setError] = useState<Error | null>(null);
  const [status, setStatus] = useState<MutationStatus>(null);

  const isPending = useMemo(() => status === "pending", [status]);
  const isSuccess = useMemo(() => status === "success", [status]);
  const isError = useMemo(() => status === "error", [status]);
  const isSettled = useMemo(() => status === "settled", [status]);

  const mutation = useMutation(api.projects.deleteProject);

  const mutate = useCallback(
    async (
      values: RequestType,
      options?: MutationOptions,
    ): Promise<ResponseType | undefined> => {
      try {
        setData(null);
        setError(null);
        setStatus("pending");

        const response = await mutation(values);
        options?.onSuccess?.(response);
        return response;
      } catch (error) {
        setStatus("error");
        options?.onError?.(error as Error);
        if (options?.throwError) {
          throw error;
        }
      } finally {
        setStatus("settled");
        options?.onSettled?.();
      }
    },
    [mutation],
  );

  return {
    mutate,
    data,
    error,
    isError,
    isPending,
    isSuccess,
    isSettled,
  };
};
