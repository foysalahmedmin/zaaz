"use client";

import useIsDark from "@/hooks/ui/useIsDark";
import { cn } from "@/lib/utils";
import { uploadFiles } from "@/services/file.service";
import getErrorMessage from "@/utils/getErrorMessage";
import { BlockNoteView } from "@blocknote/mantine";
import { useCreateBlockNote } from "@blocknote/react";
import { useEffect } from "react";
import { toast } from "react-toastify";

import "@blocknote/core/fonts/inter.css";
import "@blocknote/mantine/style.css";

type BlockNoteEditorProps = {
  /** HTML to start with. Give the editor another `key` to load other content. */
  defaultValue?: string;
  onChange: (html: string) => void;
  className?: string;
};

const uploadFile = async (file: File) => {
  const formData = new FormData();
  formData.append("file", file);
  try {
    const { data } = await uploadFiles(formData);
    return data?.[0]?.url ?? "";
  } catch (error) {
    toast.error(getErrorMessage(error, "The file could not be uploaded."));
    throw error;
  }
};

const BlockNoteEditor = ({
  defaultValue = "",
  onChange,
  className,
}: BlockNoteEditorProps) => {
  const isDark = useIsDark();
  const editor = useCreateBlockNote({ uploadFile });

  useEffect(() => {
    if (!defaultValue) return;
    const load = async () => {
      const blocks = await editor.tryParseHTMLToBlocks(defaultValue);
      editor.replaceBlocks(editor.document, blocks);
    };
    load();
    // Only the first value: after that the editor owns the content
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [editor]);

  return (
    <div
      className={cn(
        "border-input bg-card rounded-md border py-4 [&_.bn-editor]:min-h-40",
        className,
      )}
    >
      <BlockNoteView
        editor={editor}
        theme={isDark ? "dark" : "light"}
        onChange={async () =>
          onChange(await editor.blocksToHTMLLossy(editor.document))
        }
      />
    </div>
  );
};

export default BlockNoteEditor;
