import { useEffect, useRef, useCallback } from "react";
import { useEditor, EditorContent } from "@tiptap/react";
import StarterKit from "@tiptap/starter-kit";
import Underline from "@tiptap/extension-underline";
import Placeholder from "@tiptap/extension-placeholder";
import { useMutation } from "convex/react";
import { api } from "../../../convex/_generated/api";
import type { Id } from "../../../convex/_generated/dataModel";
import type { Editor } from "@tiptap/react";
import EditorToolbar from "./EditorToolbar";

interface RichEditorProps {
  documentId: Id<"documents">;
  initialContent: string;
  onEditorReady: (editor: Editor) => void;
}

export default function RichEditor({
  documentId,
  initialContent,
  onEditorReady,
}: RichEditorProps) {
  const updateDocument = useMutation(api.documents.update);
  const saveTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const isInitializedRef = useRef(false);

  const debouncedSave = useCallback(
    (content: string) => {
      if (saveTimerRef.current) clearTimeout(saveTimerRef.current);
      saveTimerRef.current = setTimeout(() => {
        updateDocument({ documentId, content });
      }, 1500);
    },
    [documentId, updateDocument]
  );

  const editor = useEditor({
    extensions: [
      StarterKit.configure({
        heading: { levels: [1, 2, 3] },
      }),
      Underline,
      Placeholder.configure({
        placeholder: "Start writing...",
      }),
    ],
    content: initialContent || "",
    onUpdate: ({ editor }) => {
      if (isInitializedRef.current) {
        debouncedSave(editor.getHTML());
      }
    },
    editorProps: {
      attributes: {
        class: "tiptap",
      },
    },
  });

  useEffect(() => {
    if (editor) {
      onEditorReady(editor);
      requestAnimationFrame(() => {
        isInitializedRef.current = true;
      });
    }
  }, [editor, onEditorReady]);

  useEffect(() => {
    return () => {
      if (saveTimerRef.current) clearTimeout(saveTimerRef.current);
    };
  }, []);

  return (
    <div className="flex flex-col h-full">
      <EditorToolbar editor={editor} />
      <div className="flex-1 overflow-y-auto px-12 py-8">
        <div className="max-w-2xl mx-auto">
          <EditorContent editor={editor} />
        </div>
      </div>
    </div>
  );
}
