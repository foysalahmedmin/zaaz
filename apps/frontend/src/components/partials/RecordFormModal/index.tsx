"use client";

import { Button } from "@/components/ui/Button";
import { FormControl } from "@/components/ui/FormControl";
import { Modal } from "@/components/ui/Modal";
import { cn } from "@/lib/utils";
import getErrorMessage from "@/utils/getErrorMessage";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { useEffect, useId, type ReactNode } from "react";
import {
  useForm,
  type DefaultValues,
  type FieldValues,
  type Path,
  type RegisterOptions,
  type UseFormReturn,
} from "react-hook-form";
import { toast } from "react-toastify";

export type TFormField<T extends FieldValues> = {
  name: Path<T>;
  label: string;
  type?:
    | "text"
    | "textarea"
    | "number"
    | "date"
    | "select"
    | "checkbox"
    | "checkboxes";
  /** Pairs of value and text, for `select` and `checkboxes`. */
  options?: (readonly [value: string, text: string])[];
  helper?: ReactNode;
  placeholder?: string;
  isOptional?: boolean;
  isDisabled?: boolean;
  step?: string;
  rules?: RegisterOptions<T, Path<T>>;
  isShown?: (values: T) => boolean;
};

/** The name and the key that most records have. */
export const NAME_RULES = {
  minLength: { value: 2, message: "Use 2 or more characters" },
};
export const KEY_RULES = {
  ...NAME_RULES,
  pattern: {
    value: /^[a-z0-9._-]+$/,
    message: "Use lowercase letters, numbers, dots, - and _",
  },
};
export const TEXT_RULES = {
  maxLength: { value: 500, message: "Use up to 500 characters" },
};

type RecordFormModalProps<R extends { _id: string }, T extends FieldValues> = {
  /** "interval" gives "Add interval" and "Edit interval". */
  noun: string;
  /** The record to edit. Without it the form creates a new one. */
  record?: R | null;
  /** Keep it outside the component: the form starts over when it changes. */
  toForm: (record?: R | null) => T;
  fields: TFormField<T>[];
  save: (data: T, id?: string) => Promise<unknown>;
  /** The lists to load again. */
  queryKeys: string[];
  isOpen: boolean;
  setIsOpen: (open: boolean) => void;
  size?: "default" | "xl";
  /** Fields that need more than an input, shown under the others. */
  children?: (form: UseFormReturn<T>) => ReactNode;
};

const RecordFormModal = <R extends { _id: string }, T extends FieldValues>({
  noun,
  record,
  toForm,
  fields,
  save,
  queryKeys,
  isOpen,
  setIsOpen,
  size,
  children,
}: RecordFormModalProps<R, T>) => {
  const id = useId();
  const queryClient = useQueryClient();

  const form = useForm<T>({
    defaultValues: toForm(record) as DefaultValues<T>,
  });
  const { register, handleSubmit, reset, watch, getFieldState, formState } =
    form;

  useEffect(() => {
    if (isOpen) reset(toForm(record));
  }, [isOpen, record, toForm, reset]);

  const mutation = useMutation({
    mutationFn: (data: T) => save(data, record?._id),
    onSuccess: () => {
      toast.success(
        `${noun.charAt(0).toUpperCase()}${noun.slice(1)} ${record ? "updated" : "added"}`,
      );
      queryKeys.forEach((key) =>
        queryClient.invalidateQueries({ queryKey: [key] }),
      );
      setIsOpen(false);
    },
    onError: (error) =>
      toast.error(getErrorMessage(error, `The ${noun} could not be saved.`)),
  });

  const values = watch();

  const renderField = (field: TFormField<T>) => {
    const { name, label, type = "text", options = [], helper } = field;
    const inputId = `${id}-${name}`;
    const error = getFieldState(name, formState).error?.message;
    const props = register(name, {
      ...(!field.isOptional &&
        type !== "checkbox" && { required: "Fill in this field" }),
      ...(type === "number" && {
        valueAsNumber: true,
        validate: (value: number) =>
          value >= 0 || (field.isOptional && isNaN(value)) || "Enter 0 or more",
      }),
      ...field.rules,
    } as RegisterOptions<T, Path<T>>);
    const message = error ? (
      <FormControl.Error id={`${inputId}-note`}>{error}</FormControl.Error>
    ) : (
      helper && (
        <FormControl.Helper id={`${inputId}-note`}>{helper}</FormControl.Helper>
      )
    );

    if (type === "checkbox") {
      return (
        <div key={name} className="sm:self-center">
          <label className="flex w-fit cursor-pointer items-center gap-2 text-sm font-medium">
            <input
              type="checkbox"
              className="accent-accent size-4"
              aria-describedby={message ? `${inputId}-note` : undefined}
              {...props}
            />
            {label}
          </label>
          {message}
        </div>
      );
    }

    if (type === "checkboxes") {
      return (
        <fieldset key={name} className="sm:col-span-2">
          <legend className="mb-1 text-sm font-medium">{label}</legend>
          <div className="grid max-h-52 gap-3 overflow-y-auto rounded-md border p-4 sm:grid-cols-2">
            {options.map(([value, text]) => (
              <label
                key={value}
                className="flex cursor-pointer items-center gap-2 text-sm"
              >
                <input
                  type="checkbox"
                  value={value}
                  className="accent-accent size-4"
                  {...props}
                />
                {text}
              </label>
            ))}
          </div>
          {message}
        </fieldset>
      );
    }

    return (
      <div key={name} className={cn(type === "textarea" && "sm:col-span-2")}>
        <FormControl.Label htmlFor={inputId}>
          {label}
          {field.isOptional && (
            <span className="text-muted-foreground font-normal">
              {" "}
              (optional)
            </span>
          )}
        </FormControl.Label>
        <FormControl
          id={inputId}
          as={type === "select" || type === "textarea" ? type : "input"}
          type={type === "number" || type === "date" ? type : undefined}
          step={type === "number" ? (field.step ?? "1") : undefined}
          min={type === "number" ? "0" : undefined}
          className={type === "textarea" ? "h-auto min-h-20 py-2" : undefined}
          placeholder={field.placeholder}
          disabled={field.isDisabled}
          aria-invalid={Boolean(error)}
          aria-describedby={message ? `${inputId}-note` : undefined}
          {...props}
        >
          {type === "select" ? (
            <>
              <option value="">{field.isOptional ? "None" : "Choose"}</option>
              {options.map(([value, text]) => (
                <option key={value} value={value}>
                  {text}
                </option>
              ))}
            </>
          ) : undefined}
        </FormControl>
        {message}
      </div>
    );
  };

  return (
    <Modal isOpen={isOpen} setIsOpen={setIsOpen}>
      <Modal.Backdrop>
        <Modal.Content size={size}>
          <Modal.Header>
            <Modal.Title>
              {record ? "Edit" : "Add"} {noun}
            </Modal.Title>
            <Modal.Close />
          </Modal.Header>

          <form
            noValidate
            onSubmit={handleSubmit((data) => mutation.mutate(data))}
          >
            <Modal.Body className="grid items-start gap-5 sm:grid-cols-2">
              {fields
                .filter(({ isShown }) => !isShown || isShown(values))
                .map(renderField)}
              {children?.(form)}
            </Modal.Body>

            <Modal.Footer>
              <Button
                type="button"
                variant="outline"
                onClick={() => setIsOpen(false)}
              >
                Cancel
              </Button>
              <Button type="submit" isLoading={mutation.isPending}>
                {record ? "Save changes" : `Add ${noun}`}
              </Button>
            </Modal.Footer>
          </form>
        </Modal.Content>
      </Modal.Backdrop>
    </Modal>
  );
};

export default RecordFormModal;
