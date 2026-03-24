import { useState } from "react";
import { useQuery, useMutation } from "convex/react";
import { api } from "../../../convex/_generated/api";
import type { Id } from "../../../convex/_generated/dataModel";
import { truncate } from "../../lib/utils";

interface KnowledgeSidebarProps {
  documentId: Id<"documents">;
}

export default function KnowledgeSidebar({ documentId }: KnowledgeSidebarProps) {
  const knowledge = useQuery(api.knowledge.listByDocument, { documentId });
  const addKnowledge = useMutation(api.knowledge.create);
  const removeKnowledge = useMutation(api.knowledge.remove);

  const [showForm, setShowForm] = useState(false);
  const [title, setTitle] = useState("");
  const [content, setContent] = useState("");
  const [expandedId, setExpandedId] = useState<Id<"knowledgeItems"> | null>(null);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!title.trim() || !content.trim()) return;

    await addKnowledge({ documentId, title: title.trim(), content: content.trim() });
    setTitle("");
    setContent("");
    setShowForm(false);
  };

  const handleDelete = async (knowledgeId: Id<"knowledgeItems">) => {
    await removeKnowledge({ knowledgeId });
    if (expandedId === knowledgeId) setExpandedId(null);
  };

  return (
    <div className="flex flex-col h-full">
      <div className="flex items-center justify-between px-4 py-3 border-b border-slate-100">
        <h2 className="text-sm font-semibold text-slate-700">Knowledge</h2>
        <button
          onClick={() => setShowForm(!showForm)}
          className="inline-flex items-center gap-1 text-xs font-medium text-primary-600 hover:text-primary-700 transition"
        >
          <svg className="h-3.5 w-3.5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
            <path strokeLinecap="round" strokeLinejoin="round" d="M12 4v16m8-8H4" />
          </svg>
          Add
        </button>
      </div>

      <div className="flex-1 overflow-y-auto">
        {/* Add form */}
        {showForm && (
          <form onSubmit={handleSubmit} className="p-4 border-b border-slate-100 bg-white">
            <input
              type="text"
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              placeholder="Title"
              className="w-full rounded-lg border border-slate-200 px-3 py-2 text-sm placeholder:text-slate-400 focus:border-primary-500 focus:ring-1 focus:ring-primary-500/20 focus:outline-none mb-2"
              autoFocus
            />
            <textarea
              value={content}
              onChange={(e) => setContent(e.target.value)}
              placeholder="Paste your reference text here..."
              rows={5}
              className="w-full rounded-lg border border-slate-200 px-3 py-2 text-sm placeholder:text-slate-400 focus:border-primary-500 focus:ring-1 focus:ring-primary-500/20 focus:outline-none resize-none mb-3"
            />
            <div className="flex gap-2">
              <button
                type="submit"
                disabled={!title.trim() || !content.trim()}
                className="flex-1 rounded-lg bg-primary-600 px-3 py-1.5 text-xs font-medium text-white transition hover:bg-primary-700 disabled:opacity-50"
              >
                Add Knowledge
              </button>
              <button
                type="button"
                onClick={() => {
                  setShowForm(false);
                  setTitle("");
                  setContent("");
                }}
                className="rounded-lg border border-slate-200 px-3 py-1.5 text-xs font-medium text-slate-600 transition hover:bg-slate-50"
              >
                Cancel
              </button>
            </div>
          </form>
        )}

        {/* Knowledge list */}
        {knowledge === undefined ? (
          <div className="p-4 text-center text-sm text-slate-400">Loading...</div>
        ) : knowledge.length === 0 ? (
          <div className="p-6 text-center">
            <svg
              className="h-10 w-10 text-slate-300 mx-auto mb-3"
              fill="none"
              viewBox="0 0 24 24"
              stroke="currentColor"
              strokeWidth={1}
            >
              <path strokeLinecap="round" strokeLinejoin="round" d="M12 6.253v13m0-13C10.832 5.477 9.246 5 7.5 5S4.168 5.477 3 6.253v13C4.168 18.477 5.754 18 7.5 18s3.332.477 4.5 1.253m0-13C13.168 5.477 14.754 5 16.5 5c1.747 0 3.332.477 4.5 1.253v13C19.832 18.477 18.247 18 16.5 18c-1.746 0-3.332.477-4.5 1.253" />
            </svg>
            <p className="text-sm text-slate-500 mb-1">No knowledge added</p>
            <p className="text-xs text-slate-400">
              Add reference materials for the AI assistant to use.
            </p>
          </div>
        ) : (
          <div className="divide-y divide-slate-100">
            {knowledge.map((item) => {
              const isExpanded = expandedId === item._id;
              return (
                <div key={item._id} className="bg-white">
                  <div
                    className="flex items-center justify-between px-4 py-3 cursor-pointer hover:bg-slate-50 transition"
                    onClick={() => setExpandedId(isExpanded ? null : item._id)}
                  >
                    <div className="flex-1 min-w-0 pr-2">
                      <h4 className="text-sm font-medium text-slate-800 truncate">
                        {item.title}
                      </h4>
                      {!isExpanded && (
                        <p className="text-xs text-slate-400 mt-0.5 truncate">
                          {truncate(item.content, 80)}
                        </p>
                      )}
                    </div>
                    <button
                      onClick={(e) => {
                        e.stopPropagation();
                        handleDelete(item._id);
                      }}
                      className="text-slate-300 hover:text-red-500 transition shrink-0 p-1"
                      title="Remove"
                    >
                      <svg className="h-3.5 w-3.5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                        <path strokeLinecap="round" strokeLinejoin="round" d="M6 18L18 6M6 6l12 12" />
                      </svg>
                    </button>
                  </div>
                  {isExpanded && (
                    <div className="px-4 pb-3">
                      <p className="text-xs text-slate-600 leading-relaxed whitespace-pre-wrap bg-slate-50 rounded-lg p-3 max-h-48 overflow-y-auto">
                        {item.content}
                      </p>
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        )}
      </div>
    </div>
  );
}
