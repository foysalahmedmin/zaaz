import { Button } from "@/components/ui/Button";
import { Card } from "@/components/ui/Card";
import { DatePicker } from "@/components/ui/DatePicker";
import { FormControl } from "@/components/ui/FormControl";
import type { TList } from "@/hooks/states/useList";
import { X } from "lucide-react";
import { useId } from "react";

export type TFilterField = {
  /** The query parameter of the API. */
  name: string;
  label: string;
  /** Pairs of value and text. */
  options: (readonly [value: string, text: string])[];
};

export const ACTIVE_FILTER: TFilterField = {
  name: "is_active",
  label: "Status",
  options: [
    ["true", "Active"],
    ["false", "Inactive"],
  ],
};

/** For a filter that picks one of another list's items. */
export const toOptions = (
  items?: { _id: string; name: string }[],
): TFilterField["options"] =>
  (items ?? []).map(({ _id, name }) => [_id, name] as const);

const ListFilters = ({
  list,
  fields = [],
}: {
  list: TList;
  fields?: TFilterField[];
}) => {
  const id = useId();
  const { filters, setFilter } = list;

  return (
    <Card className="flex flex-wrap items-end gap-4 p-4">
      <fieldset className="w-full min-w-0 sm:w-auto">
        <legend className="mb-1 text-sm font-medium">Created</legend>
        <div className="border-input focus-within:ring-accent flex h-9 items-center overflow-hidden rounded-md border focus-within:ring-1">
          <DatePicker
            aria-label="From"
            value={filters.gte ?? ""}
            max={filters.lte}
            onChange={(e) => setFilter("gte", e.target.value)}
            className="min-w-0 border-0 focus-visible:ring-0"
          />
          <span className="bg-muted text-muted-foreground flex h-9 items-center border-x px-2 text-xs">
            to
          </span>
          <DatePicker
            aria-label="To"
            value={filters.lte ?? ""}
            min={filters.gte}
            onChange={(e) => setFilter("lte", e.target.value)}
            className="min-w-0 border-0 focus-visible:ring-0"
          />
        </div>
      </fieldset>

      {fields.map(({ name, label, options }) => (
        <div key={name} className="min-w-36 flex-1 sm:max-w-56">
          <FormControl.Label htmlFor={`${id}-${name}`}>
            {label}
          </FormControl.Label>
          <FormControl
            as="select"
            id={`${id}-${name}`}
            value={filters[name] ?? ""}
            onChange={(e) => setFilter(name, e.target.value)}
            className="h-9"
          >
            <option value="">All</option>
            {options.map(([value, text]) => (
              <option key={value} value={value}>
                {text}
              </option>
            ))}
          </FormControl>
        </div>
      ))}

      {list.isFiltered && (
        <Button
          variant="ghost"
          className="ms-auto h-9"
          onClick={list.resetFilters}
        >
          <X className="size-4" />
          Reset
        </Button>
      )}
    </Card>
  );
};

export default ListFilters;
