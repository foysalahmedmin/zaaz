import useAlert from "@/hooks/ui/useAlert";
import useListMutation from "@/hooks/utils/useListMutation";

type TOptions = {
  /** "interval" gives "Delete this interval?" and "Interval deleted". */
  noun: string;
  remove: (id: string) => Promise<unknown>;
  queryKey: string;
  /** What deleting means. By default the recycle bin can bring it back. */
  message?: string;
};

export const NO_RESTORE = "This cannot be undone.";

/** Asks first, then deletes one record of a list. */
const useDeleteRecord = ({
  noun,
  remove,
  queryKey,
  message = "You can restore it from the recycle bin.",
}: TOptions) => {
  const confirm = useAlert();
  const { mutate } = useListMutation({
    run: remove,
    done: `${noun.charAt(0).toUpperCase()}${noun.slice(1)} deleted`,
    queryKeys: [[queryKey]],
  });

  return async (id: string, name?: string) => {
    const isConfirmed = await confirm({
      title: name ? `Delete “${name}”?` : `Delete this ${noun}?`,
      message,
      confirmText: "Delete",
    });
    if (isConfirmed) mutate(id);
  };
};

export default useDeleteRecord;
