"use client";

import RowActions from "@/components/partials/RowActions";
import TwoLines from "@/components/partials/TwoLines";
import { Badge, type BadgeTone } from "@/components/ui/Badge";
import type { TColumn, TState } from "@/components/ui/DataTable";
import DataTable from "@/components/ui/DataTable";
import type { TFile } from "@/types/file.type";
import { formatDate, formatFileSize } from "@/utils/format";
import { ExternalLink, FileText, ImageIcon, Trash2, Video } from "lucide-react";

const STATUS_TONES: Record<string, BadgeTone> = {
  active: "success",
  inactive: "neutral",
  archived: "neutral",
};

const FileThumbnail = ({ file }: { file: TFile }) => {
  const type = file.mimetype?.split("/")[0];

  if (type === "image" && file.url) {
    return (
      <img
        src={file.url}
        alt=""
        loading="lazy"
        className="bg-muted size-10 shrink-0 rounded object-cover"
      />
    );
  }

  const FileIcon =
    type === "image" ? ImageIcon : type === "video" ? Video : FileText;
  return (
    <span className="bg-muted text-muted-foreground flex size-10 shrink-0 items-center justify-center rounded">
      <FileIcon className="size-5" />
    </span>
  );
};

type FilesDataTableSectionProps = {
  data?: TFile[];
  isLoading: boolean;
  isError?: boolean;
  onDelete: (row: TFile) => void;
  state?: TState;
};

const FilesDataTableSection = ({
  data = [],
  isLoading,
  isError,
  onDelete,
  state,
}: FilesDataTableSectionProps) => {
  const columns: TColumn<TFile>[] = [
    {
      name: "File",
      field: "name",
      isSortable: true,
      cell: ({ row }) => (
        <div className="flex items-center gap-3">
          <FileThumbnail file={row} />
          <TwoLines title={row.name || row.originalname} text={row.mimetype} />
        </div>
      ),
    },
    {
      name: "Size",
      field: "size",
      isSortable: true,
      cell: ({ row }) => formatFileSize(row.size),
    },
    {
      name: "Stored in",
      field: "provider",
      isSortable: true,
      cell: ({ row }) =>
        row.provider === "gcs" ? "Google Cloud" : "This server",
    },
    {
      name: "Status",
      field: "status",
      isSortable: true,
      cell: ({ row }) => (
        <Badge
          tone={STATUS_TONES[row.status] ?? "neutral"}
          className="capitalize"
        >
          {row.status}
        </Badge>
      ),
    },
    {
      name: "Uploaded",
      field: "created_at",
      isSortable: true,
      cell: ({ row }) => formatDate(row.created_at),
    },
    {
      name: "Actions",
      field: "_id",
      cell: ({ row }) => (
        <RowActions
          actions={[
            Boolean(row.url) && {
              label: "Open",
              icon: ExternalLink,
              href: row.url,
              isNewTab: true,
            },
            {
              label: "Delete",
              icon: Trash2,
              onClick: () => onDelete(row),
              isDanger: true,
            },
          ]}
        />
      ),
    },
  ];

  return (
    <DataTable
      status={isLoading ? "loading" : isError ? "error" : "success"}
      columns={columns}
      data={data}
      state={state}
    />
  );
};

export default FilesDataTableSection;
