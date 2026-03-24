import { Link } from "react-router-dom";
import { useConvexAuth } from "convex/react";

export default function LandingPage() {
  const { isAuthenticated } = useConvexAuth();

  return (
    <div className="min-h-screen bg-white">
      {/* Nav */}
      <nav className="flex items-center justify-between px-8 py-5 max-w-6xl mx-auto">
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
          <span className="text-xl font-semibold text-slate-900">
            Ignite Writer
          </span>
        </div>
        <Link
          to={isAuthenticated ? "/dashboard" : "/auth"}
          className="rounded-lg bg-primary-600 px-5 py-2.5 text-sm font-medium text-white shadow-sm transition hover:bg-primary-700"
        >
          {isAuthenticated ? "Go to Dashboard" : "Get Started"}
        </Link>
      </nav>

      {/* Hero */}
      <section className="px-8 pt-24 pb-20 max-w-4xl mx-auto text-center">
        <h1 className="font-serif text-5xl font-bold leading-tight text-slate-900 sm:text-6xl">
          Write smarter with
          <br />
          <span className="text-primary-600">AI and context</span>
        </h1>
        <p className="mt-6 text-lg text-slate-600 max-w-2xl mx-auto leading-relaxed">
          Ignite Writer is a focused document editor that lets you bring your
          reference materials directly into your writing flow. An AI assistant
          uses your knowledge to help you draft, edit, and refine your work.
        </p>
        <div className="mt-10 flex items-center justify-center gap-4">
          <Link
            to={isAuthenticated ? "/dashboard" : "/auth"}
            className="rounded-xl bg-primary-600 px-8 py-3.5 text-base font-semibold text-white shadow-md transition hover:bg-primary-700 hover:shadow-lg"
          >
            Start Writing
          </Link>
        </div>
      </section>

      {/* Features */}
      <section className="px-8 py-20 bg-slate-50">
        <div className="max-w-5xl mx-auto">
          <h2 className="text-center font-serif text-3xl font-bold text-slate-900 mb-14">
            Everything you need to write with clarity
          </h2>
          <div className="grid gap-8 md:grid-cols-3">
            <FeatureCard
              icon={
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  d="M12 6.253v13m0-13C10.832 5.477 9.246 5 7.5 5S4.168 5.477 3 6.253v13C4.168 18.477 5.754 18 7.5 18s3.332.477 4.5 1.253m0-13C13.168 5.477 14.754 5 16.5 5c1.747 0 3.332.477 4.5 1.253v13C19.832 18.477 18.247 18 16.5 18c-1.746 0-3.332.477-4.5 1.253"
                />
              }
              title="Knowledge Sidebar"
              description="Add reference materials, notes, and context directly alongside your document. Your knowledge is always within reach."
            />
            <FeatureCard
              icon={
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  d="M9.813 15.904L9 18.75l-.813-2.846a4.5 4.5 0 00-3.09-3.09L2.25 12l2.846-.813a4.5 4.5 0 003.09-3.09L9 5.25l.813 2.846a4.5 4.5 0 003.09 3.09L15.75 12l-2.846.813a4.5 4.5 0 00-3.09 3.09zM18.259 8.715L18 9.75l-.259-1.035a3.375 3.375 0 00-2.455-2.456L14.25 6l1.036-.259a3.375 3.375 0 002.455-2.456L18 2.25l.259 1.035a3.375 3.375 0 002.455 2.456L21.75 6l-1.036.259a3.375 3.375 0 00-2.455 2.456z"
                />
              }
              title="AI Writing Assistant"
              description="An AI chat that understands your context. Ask it to draft, edit, or expand your text -- it references your knowledge as it writes."
            />
            <FeatureCard
              icon={
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  d="M16.862 4.487l1.687-1.688a1.875 1.875 0 112.652 2.652L10.582 16.07a4.5 4.5 0 01-1.897 1.13L6 18l.8-2.685a4.5 4.5 0 011.13-1.897l8.932-8.931zm0 0L19.5 7.125M18 14v4.75A2.25 2.25 0 0115.75 21H5.25A2.25 2.25 0 013 18.75V8.25A2.25 2.25 0 015.25 6H10"
                />
              }
              title="Rich Document Editor"
              description="A clean, distraction-free writing space with formatting tools. Auto-saves your work so you never lose a word."
            />
          </div>
        </div>
      </section>

      {/* Footer */}
      <footer className="px-8 py-8 text-center text-sm text-slate-400">
        Ignite Writer &middot; Write with intelligence
      </footer>
    </div>
  );
}

function FeatureCard({
  icon,
  title,
  description,
}: {
  icon: React.ReactNode;
  title: string;
  description: string;
}) {
  return (
    <div className="rounded-xl bg-white p-8 shadow-sm border border-slate-100">
      <div className="mb-4 inline-flex h-12 w-12 items-center justify-center rounded-lg bg-primary-50">
        <svg
          className="h-6 w-6 text-primary-600"
          fill="none"
          viewBox="0 0 24 24"
          stroke="currentColor"
          strokeWidth={1.5}
        >
          {icon}
        </svg>
      </div>
      <h3 className="text-lg font-semibold text-slate-900 mb-2">{title}</h3>
      <p className="text-slate-600 leading-relaxed text-sm">{description}</p>
    </div>
  );
}
