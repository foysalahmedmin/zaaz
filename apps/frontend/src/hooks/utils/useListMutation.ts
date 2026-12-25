import getErrorMessage from "@/utils/getErrorMessage";
import {
  useMutation,
  useQueryClient,
  type QueryKey,
} from "@tanstack/react-query";
import { toast } from "react-toastify";

type TOptions<V> = {
  run: (variables: V) => Promise<unknown>;
  /** Shown when it worked. */
  done?: string;
  /** The lists to load again. */
  queryKeys: QueryKey[];
};

/** A change to a list: tells how it went and loads the list again. */
const useListMutation = <V = void>({ run, done, queryKeys }: TOptions<V>) => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: run,
    onSuccess: () => {
      if (done) toast.success(done);
      queryKeys.forEach((queryKey) =>
        queryClient.invalidateQueries({ queryKey }),
      );
    },
    onError: (error) => toast.error(getErrorMessage(error)),
  });
};

export default useListMutation;
