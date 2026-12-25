"use client";

import { toOptions } from "@/components/partials/ListFilters";
import RecordFormModal, {
  KEY_RULES,
  NAME_RULES,
  TEXT_RULES,
  type TFormField,
} from "@/components/partials/RecordFormModal";
import { Button } from "@/components/ui/Button";
import { FormControl } from "@/components/ui/FormControl";
import {
  createFeaturePopup,
  updateFeaturePopup,
  type TFeaturePopupPayload,
} from "@/services/feature-popup.service";
import { fetchFeatures } from "@/services/feature.service";
import type {
  TFeaturePopup,
  TFeaturePopupAction,
} from "@/types/feature-popup.type";
import getRefId from "@/utils/getRefId";
import { useQuery } from "@tanstack/react-query";
import { Plus, X } from "lucide-react";
import dynamic from "next/dynamic";
import { useEffect, useId, useState } from "react";
import { useFieldArray, type UseFormReturn } from "react-hook-form";
import { toast } from "react-toastify";

// The editor is large: load it only when the dialog opens
const BlockNoteEditor = dynamic(
  () => import("@/components/ui/BlockNoteEditor"),
  {
    ssr: false,
    loading: () => <div className="bg-muted h-48 animate-pulse rounded-md" />,
  },
);

type FeaturePopupFormModalProps = {
  /** Without it the form creates a new one. */
  popup?: TFeaturePopup | null;
  isOpen: boolean;
  setIsOpen: (open: boolean) => void;
};

const toForm = (popup?: TFeaturePopup | null) => ({
  feature: getRefId(popup?.feature) ?? "",
  name: popup?.name ?? "",
  value: popup?.value ?? "",
  description: popup?.description ?? "",
  category: popup?.category ?? ("single-time" as const),
  size: popup?.size ?? ("md" as const),
  priority: popup?.priority ?? 0,
  delay: popup?.delay ?? 0,
  duration: popup?.duration ?? 0,
  is_active: popup?.is_active ?? true,
  /** The address of the saved image or video, or a new file. */
  media: (popup?.video || popup?.image || "") as string | File,
  content: popup?.content ?? "",
  actions: popup?.actions ?? ([] as TFeaturePopupAction[]),
});

type TForm = ReturnType<typeof toForm>;

const isVideo = (media: string | File, popup?: TFeaturePopup | null) =>
  media instanceof File
    ? media.type.startsWith("video/")
    : Boolean(media) && media === popup?.video;

const save = (
  { media, ...data }: TForm,
  popup?: TFeaturePopup | null,
): Promise<unknown> => {
  const payload: TFeaturePopupPayload = data;
  if (media instanceof File) {
    payload[isVideo(media) ? "video" : "image"] = media;
    // A popup shows one of them
    if (popup) payload[isVideo(media) ? "image" : "video"] = "";
  } else if (!media && popup) {
    payload.image = "";
    payload.video = "";
  }
  return popup
    ? updateFeaturePopup(popup._id, payload)
    : createFeaturePopup(payload);
};

const IMAGES = "image/jpeg,image/png,image/webp,image/gif";
const VIDEOS = "video/mp4,video/webm,video/ogg";
const MEGABYTE = 1_000_000;

const MediaField = ({
  form: { watch, setValue },
  popup,
}: {
  form: UseFormReturn<TForm>;
  popup?: TFeaturePopup | null;
}) => {
  const id = useId();
  const media = watch("media");
  const [url, setUrl] = useState("");

  useEffect(() => {
    if (!(media instanceof File)) return setUrl(media);
    const preview = URL.createObjectURL(media);
    setUrl(preview);
    return () => URL.revokeObjectURL(preview);
  }, [media]);

  const onChoose = (file?: File) => {
    if (!file) return;
    const limit = isVideo(file) ? 50 : 5;
    if (file.size > limit * MEGABYTE) {
      toast.error(`This file is larger than ${limit} MB.`);
      return;
    }
    setValue("media", file, { shouldDirty: true });
  };

  return (
    <div className="sm:col-span-2">
      <FormControl.Label htmlFor={id}>
        Image or video{" "}
        <span className="text-muted-foreground font-normal">(optional)</span>
      </FormControl.Label>
      {url && (
        <div className="mb-3 flex items-start gap-3">
          {isVideo(media, popup) ? (
            <video src={url} controls className="max-h-40 rounded-md" />
          ) : (
            <img src={url} alt="" className="max-h-40 rounded-md" />
          )}
          <Button
            type="button"
            size="sm"
            variant="outline"
            onClick={() => setValue("media", "", { shouldDirty: true })}
          >
            <X className="size-4" /> Remove
          </Button>
        </div>
      )}
      <FormControl
        id={id}
        type="file"
        className="h-auto py-2"
        accept={`${IMAGES},${VIDEOS}`}
        aria-describedby={`${id}-note`}
        onChange={(e: React.ChangeEvent<HTMLInputElement>) => {
          onChoose(e.target.files?.[0]);
          e.target.value = "";
        }}
      />
      <FormControl.Helper id={`${id}-note`}>
        Images up to 5 MB, videos up to 50 MB
      </FormControl.Helper>
    </div>
  );
};

const ACTION_FIELDS = [
  ["type", "Type", { link: "Link", other: "Other" }],
  [
    "position",
    "Place",
    { header: "Header", content: "Content", footer: "Footer" },
  ],
  [
    "variant",
    "Look",
    {
      default: "Default",
      primary: "Primary",
      secondary: "Secondary",
      outline: "Outline",
      destructive: "Danger",
      link: "Link",
    },
  ],
  [
    "size",
    "Size",
    {
      default: "Default",
      sm: "Small",
      lg: "Large",
      full: "Full width",
      icon: "Icon",
      "icon-sm": "Small icon",
      "icon-lg": "Large icon",
    },
  ],
] as const;

const ActionsField = ({ form }: { form: UseFormReturn<TForm> }) => {
  const id = useId();
  const {
    control,
    register,
    watch,
    formState: { errors },
  } = form;
  const { fields, append, remove } = useFieldArray({
    control,
    name: "actions",
  });

  return (
    <fieldset className="sm:col-span-2">
      <legend className="mb-1 text-sm font-medium">
        Buttons{" "}
        <span className="text-muted-foreground font-normal">(optional)</span>
      </legend>
      <div className="space-y-3">
        {fields.map((field, index) => {
          const error = errors.actions?.[index]?.name;
          return (
            <div
              key={field.id}
              className="grid gap-4 rounded-md border p-4 sm:grid-cols-2"
            >
              <div>
                <FormControl.Label htmlFor={`${id}-${index}-name`}>
                  Text
                </FormControl.Label>
                <FormControl
                  id={`${id}-${index}-name`}
                  aria-invalid={Boolean(error)}
                  {...register(`actions.${index}.name`, {
                    required: "Fill in this field",
                    ...NAME_RULES,
                  })}
                />
                {error && (
                  <FormControl.Error>{error.message}</FormControl.Error>
                )}
              </div>
              {watch(`actions.${index}.type`) === "link" && (
                <div>
                  <FormControl.Label htmlFor={`${id}-${index}-path`}>
                    Opens
                  </FormControl.Label>
                  <FormControl
                    id={`${id}-${index}-path`}
                    placeholder="/pricing or https://…"
                    {...register(`actions.${index}.path`)}
                  />
                </div>
              )}
              {ACTION_FIELDS.map(([name, label, options]) => (
                <div key={name}>
                  <FormControl.Label htmlFor={`${id}-${index}-${name}`}>
                    {label}
                  </FormControl.Label>
                  <FormControl
                    as="select"
                    id={`${id}-${index}-${name}`}
                    {...register(`actions.${index}.${name}`)}
                  >
                    {Object.entries(options).map(([value, text]) => (
                      <option key={value} value={value}>
                        {text}
                      </option>
                    ))}
                  </FormControl>
                </div>
              ))}
              <Button
                type="button"
                size="sm"
                variant="outline"
                className="w-fit [--accent:var(--destructive)]"
                onClick={() => remove(index)}
              >
                <X className="size-4" /> Remove button
              </Button>
            </div>
          );
        })}
        <Button
          type="button"
          size="sm"
          variant="outline"
          onClick={() =>
            append({
              name: "",
              path: "",
              type: "link",
              variant: "default",
              size: "default",
              position: "content",
            })
          }
        >
          <Plus className="size-4" /> Add button
        </Button>
      </div>
    </fieldset>
  );
};

const FeaturePopupFormModal = ({
  popup,
  isOpen,
  setIsOpen,
}: FeaturePopupFormModalProps) => {
  const { data: features } = useQuery({
    queryKey: ["features", "options"],
    queryFn: () => fetchFeatures({ sort: "name", all: true }),
    enabled: isOpen,
  });

  const fields: TFormField<TForm>[] = [
    { name: "name", label: "Name", rules: NAME_RULES },
    {
      name: "value",
      label: "Key",
      placeholder: "new-writer",
      rules: KEY_RULES,
    },
    {
      name: "feature",
      label: "Feature",
      type: "select",
      options: toOptions(features?.data),
    },
    {
      name: "category",
      label: "Shown",
      type: "select",
      options: [
        ["single-time", "Once per session"],
        ["multi-time", "Every time"],
      ],
    },
    {
      name: "description",
      label: "Description",
      type: "textarea",
      isOptional: true,
      rules: TEXT_RULES,
    },
    { name: "delay", label: "Wait before it opens (seconds)", type: "number" },
    {
      name: "duration",
      label: "Close by itself after (seconds)",
      type: "number",
      helper: "0 means it stays open",
    },
    {
      name: "priority",
      label: "Priority",
      type: "number",
      helper: "The highest number is shown first",
    },
    {
      name: "size",
      label: "Size",
      type: "select",
      options: [
        ["sm", "Small"],
        ["md", "Medium"],
        ["lg", "Large"],
        ["xl", "Extra large"],
        ["full", "Full screen"],
      ],
    },
    { name: "is_active", label: "Active", type: "checkbox" },
  ];

  return (
    <RecordFormModal
      noun="popup"
      record={popup}
      toForm={toForm}
      fields={fields}
      save={(data) => save(data, popup)}
      queryKeys={["feature-popups"]}
      isOpen={isOpen}
      setIsOpen={setIsOpen}
      size="xl"
    >
      {(form) => (
        <>
          <MediaField form={form} popup={popup} />
          <div className="sm:col-span-2">
            <p className="mb-1 text-sm font-medium">
              Content{" "}
              <span className="text-muted-foreground font-normal">
                (optional)
              </span>
            </p>
            <BlockNoteEditor
              key={popup?._id}
              defaultValue={popup?.content}
              onChange={(html) =>
                form.setValue("content", html, { shouldDirty: true })
              }
            />
          </div>
          <ActionsField form={form} />
        </>
      )}
    </RecordFormModal>
  );
};

export default FeaturePopupFormModal;
