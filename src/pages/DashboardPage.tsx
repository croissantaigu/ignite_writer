import { useQuery, useMutation } from "convex/react";
import { useAuthActions } from "@convex-dev/auth/react";
import { useNavigate } from "react-router-dom";
import { api } from "../../convex/_generated/api";
import { formatRelativeTime } from "../lib/utils";
import LoadingSpinner from "../components/shared/LoadingSpinner";
import type { Id } from "../../convex/_generated/dataModel";

export default function DashboardPage() {
  const user = useQuery(api.users.currentUser);
  const documents = useQuery(api.documents.list);
  const createDocument = useMutation(api.documents.create);
  const removeDocument = useMutation(api.documents.remove);
  const { signOut } = useAuthActions();
  const navigate = useNavigate();

  const handleCreate = async () => {
    const docId = await createDocument();
    navigate(`/documents/${docId}`);
  };

  const handleDelete = async (
    e: React.MouseEvent,
    documentId: Id<"documents">
  ) => {
    e.stopPropagation();
    if (window.confirm("Delete this document? This cannot be undone.")) {
      await removeDocument({ documentId });
    }
  };

  if (documents === undefined) {
    return (
      <div className="flex h-screen items-center justify-center">
        <LoadingSpinner />
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-slate-50">
      {/* Header */}
      <header className="bg-white border-b border-slate-100 sticky top-0 z-10">
        <div className="max-w-5xl mx-auto px-6 py-4 flex items-center justify-between">
          <div className="flex items-center gap-2">
            <div className="h-8 w-8 rounded-lg bg-primary-600 flex items-center justify-center">
              <svg
                className="h-5 w-5 text-white"
                fill="none"
                viewBox="0 0 24 24"
                stroke="currentColor"
                strokeWidth={2}
              >
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  d="M15.232 5.232l3.536 3.536m-2.036-5.036a2.5 2.5 0 113.536 3.536L6.5 21.036H3v-3.572L16.732 3.732z"
                />
              </svg>
            </div>
            <span className="text-lg font-semibold text-slate-900">
              Ignite Writer
            </span>
          </div>
          <div className="flex items-center gap-4">
            {user && (
              <span className="text-sm text-slate-600">
                {user?.name || user?.email || "User"}
              </span>
            )}
            <button
              onClick={() => signOut()}
              className="text-sm text-slate-500 hover:text-slate-700 transition"
            >
              Sign out
            </button>
          </div>
        </div>
      </header>

      {/* Content */}
      <main className="max-w-5xl mx-auto px-6 py-10">
        <div className="flex items-center justify-between mb-8">
          <h1 className="text-2xl font-bold text-slate-900">My Documents</h1>
          <button
            onClick={handleCreate}
            className="inline-flex items-center gap-2 rounded-lg bg-primary-600 px-5 py-2.5 text-sm font-medium text-white shadow-sm transition hover:bg-primary-700"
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
                d="M12 4v16m8-8H4"
              />
            </svg>
            New Document
          </button>
        </div>

        {documents.length === 0 ? (
          <div className="text-center py-20">
            <svg
              className="h-16 w-16 text-slate-300 mx-auto mb-4"
              fill="none"
              viewBox="0 0 24 24"
              stroke="currentColor"
              strokeWidth={1}
            >
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                d="M19.5 14.25v-2.625a3.375 3.375 0 00-3.375-3.375h-1.5A1.125 1.125 0 0113.5 7.125v-1.5a3.375 3.375 0 00-3.375-3.375H8.25m2.25 0H5.625c-.621 0-1.125.504-1.125 1.125v17.25c0 .621.504 1.125 1.125 1.125h12.75c.621 0 1.125-.504 1.125-1.125V11.25a9 9 0 00-9-9z"
              />
            </svg>
            <h3 className="text-lg font-medium text-slate-600 mb-2">
              No documents yet
            </h3>
            <p className="text-slate-400 mb-6">
              Create your first document to get started writing.
            </p>
            <button
              onClick={handleCreate}
              className="rounded-lg bg-primary-600 px-6 py-2.5 text-sm font-medium text-white shadow-sm transition hover:bg-primary-700"
            >
              Create Document
            </button>
          </div>
        ) : (
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {documents.map((doc) => (
              <div
                key={doc._id}
                onClick={() => navigate(`/documents/${doc._id}`)}
                className="group cursor-pointer rounded-xl bg-white border border-slate-100 p-6 shadow-sm transition hover:shadow-md hover:border-slate-200"
              >
                <div className="flex items-start justify-between mb-3">
                  <h3 className="text-base font-semibold text-slate-900 group-hover:text-primary-600 transition truncate pr-2">
                    {doc.title}
                  </h3>
                  <button
                    onClick={(e) => handleDelete(e, doc._id)}
                    className="opacity-0 group-hover:opacity-100 text-slate-400 hover:text-red-500 transition p-1 -m-1"
                    title="Delete document"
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
                        d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16"
                      />
                    </svg>
                  </button>
                </div>
                <p className="text-xs text-slate-400">
                  Updated {formatRelativeTime(doc.updatedAt)}
                </p>
              </div>
            ))}
          </div>
        )}
      </main>
    </div>
  );
}
