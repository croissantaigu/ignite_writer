import { useState, useCallback, useEffect, useRef } from "react";
import { useParams, useNavigate } from "react-router-dom";
import { useQuery, useMutation } from "convex/react";
import { api } from "../../convex/_generated/api";
import type { Id } from "../../convex/_generated/dataModel";
import { formatRelativeTime } from "../lib/utils";
import LoadingSpinner from "../components/shared/LoadingSpinner";
import RichEditor from "../components/editor/RichEditor";
import KnowledgeSidebar from "../components/editor/KnowledgeSidebar";
import AIChatSidebar from "../components/editor/AIChatSidebar";
import type { Editor } from "@tiptap/react";

export default function DocumentPage() {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const documentId = id as Id<"documents">;

  const document = useQuery(api.documents.get, { documentId });
  const updateDocument = useMutation(api.documents.update);

  const [title, setTitle] = useState("");
  const [titleInitialized, setTitleInitialized] = useState(false);
  const [leftOpen, setLeftOpen] = useState(true);
  const [rightOpen, setRightOpen] = useState(true);
  const editorRef = useRef<Editor | null>(null);
  const saveTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  useEffect(() => {
    if (document && !titleInitialized) {
      setTitle(document.title);
      setTitleInitialized(true);
    }
  }, [document, titleInitialized]);

  const debouncedSaveTitle = useCallback(
    (newTitle: string) => {
      if (saveTimerRef.current) clearTimeout(saveTimerRef.current);
      saveTimerRef.current = setTimeout(() => {
        updateDocument({ documentId, title: newTitle });
      }, 1000);
    },
    [documentId, updateDocument]
  );

  const handleTitleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const newTitle = e.target.value;
    setTitle(newTitle);
    debouncedSaveTitle(newTitle);
  };

  const handleInsertText = useCallback((text: string) => {
    const editor = editorRef.current;
    if (!editor) return;
    editor.chain().focus().insertContent(text).run();
  }, []);

  if (document === undefined) {
    return (
      <div className="flex h-screen items-center justify-center">
        <LoadingSpinner />
      </div>
    );
  }

  if (document === null) {
    return (
      <div className="flex h-screen flex-col items-center justify-center gap-4">
        <p className="text-slate-600">Document not found.</p>
        <button
          onClick={() => navigate("/dashboard")}
          className="text-primary-600 hover:underline text-sm"
        >
          Back to Dashboard
        </button>
      </div>
    );
  }

  return (
    <div className="flex h-screen flex-col bg-white">
      {/* Top Bar */}
      <header className="flex items-center justify-between border-b border-slate-100 px-4 py-2.5 bg-white shrink-0">
        <div className="flex items-center gap-3">
          <button
            onClick={() => navigate("/dashboard")}
            className="flex items-center gap-1.5 text-sm text-slate-500 hover:text-slate-700 transition"
          >
            <svg
              className="h-4 w-4"
              fill="none"
              viewBox="0 0 24 24"
              stroke="currentColor"
              strokeWidth={2}
            >
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                d="M15 19l-7-7 7-7"
              />
            </svg>
            Dashboard
          </button>
          <div className="h-5 w-px bg-slate-200" />
          <input
            type="text"
            value={title}
            onChange={handleTitleChange}
            className="text-base font-semibold text-slate-900 border-none outline-none bg-transparent focus:ring-0 p-0 w-64"
            placeholder="Untitled Document"
          />
        </div>
        <div className="flex items-center gap-4">
          <span className="text-xs text-slate-400">
            Saved {formatRelativeTime(document.updatedAt)}
          </span>
          <div className="flex items-center gap-1">
            <button
              onClick={() => setLeftOpen(!leftOpen)}
              className={`p-1.5 rounded-md transition ${leftOpen ? "bg-slate-100 text-slate-700" : "text-slate-400 hover:text-slate-600"}`}
              title="Toggle knowledge panel"
            >
              <svg className="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                <path strokeLinecap="round" strokeLinejoin="round" d="M3 7v10a2 2 0 002 2h14a2 2 0 002-2V9a2 2 0 00-2-2h-6l-2-2H5a2 2 0 00-2 2z" />
              </svg>
            </button>
            <button
              onClick={() => setRightOpen(!rightOpen)}
              className={`p-1.5 rounded-md transition ${rightOpen ? "bg-slate-100 text-slate-700" : "text-slate-400 hover:text-slate-600"}`}
              title="Toggle AI assistant"
            >
              <svg className="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                <path strokeLinecap="round" strokeLinejoin="round" d="M8 10h.01M12 10h.01M16 10h.01M9 16H5a2 2 0 01-2-2V6a2 2 0 012-2h14a2 2 0 012 2v8a2 2 0 01-2 2h-5l-5 5v-5z" />
              </svg>
            </button>
          </div>
        </div>
      </header>

      {/* Three-column layout */}
      <div className="flex flex-1 overflow-hidden">
        {/* Left Sidebar */}
        {leftOpen && (
          <div className="w-[300px] shrink-0 border-r border-slate-100 overflow-y-auto bg-slate-50/50">
            <KnowledgeSidebar documentId={documentId} />
          </div>
        )}

        {/* Center Editor */}
        <div className="flex-1 overflow-y-auto">
          <RichEditor
            documentId={documentId}
            initialContent={document.content}
            onEditorReady={(editor) => {
              editorRef.current = editor;
            }}
          />
        </div>

        {/* Right Sidebar */}
        {rightOpen && (
          <div className="w-[350px] shrink-0 border-l border-slate-100 overflow-hidden bg-slate-50/50">
            <AIChatSidebar
              documentId={documentId}
              onInsertText={handleInsertText}
            />
          </div>
        )}
      </div>
    </div>
  );
}
