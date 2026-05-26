import { useState, useEffect, useRef } from 'react';
import { Link } from 'react-router-dom';

// ─── CodeBlock ────────────────────────────────────────────────────────────────

function CodeBlock({ code, language = 'bash' }: { code: string; language?: string }) {
  const [copied, setCopied] = useState(false);
  return (
    <div className="relative group">
      <pre className="bg-slate-900 text-slate-100 rounded-xl p-4 text-sm overflow-x-auto font-mono leading-relaxed">
        <code data-language={language}>{code}</code>
      </pre>
      <button
        onClick={() => {
          navigator.clipboard.writeText(code);
          setCopied(true);
          setTimeout(() => setCopied(false), 2000);
        }}
        className="absolute top-3 right-3 opacity-0 group-hover:opacity-100 transition-opacity px-2 py-1 text-xs bg-slate-700 hover:bg-slate-600 text-slate-200 rounded-lg"
      >
        {copied ? 'Copied!' : 'Copy'}
      </button>
    </div>
  );
}

// ─── EndpointCard ─────────────────────────────────────────────────────────────

const METHOD_COLORS: Record<string, string> = {
  GET: 'bg-green-100 text-green-700 dark:bg-green-900/40 dark:text-green-400',
  POST: 'bg-blue-100 text-blue-700 dark:bg-blue-900/40 dark:text-blue-400',
  PUT: 'bg-yellow-100 text-yellow-700 dark:bg-yellow-900/40 dark:text-yellow-400',
  DELETE: 'bg-red-100 text-red-700 dark:bg-red-900/40 dark:text-red-400',
  PATCH: 'bg-purple-100 text-purple-700 dark:bg-purple-900/40 dark:text-purple-400',
};

function EndpointCard({
  method,
  path,
  description,
  auth,
  body,
  response,
}: {
  method: 'GET' | 'POST' | 'PUT' | 'DELETE' | 'PATCH';
  path: string;
  description: string;
  auth?: boolean;
  body?: string;
  response?: string;
}) {
  const [showBody, setShowBody] = useState(false);
  const [showResponse, setShowResponse] = useState(false);

  return (
    <div className="border border-slate-200 dark:border-slate-700 rounded-xl overflow-hidden mb-4">
      <div className="flex items-start gap-3 p-4 bg-white dark:bg-slate-800">
        <span
          className={`inline-block shrink-0 px-2 py-0.5 rounded-md text-xs font-bold font-mono uppercase tracking-wide ${METHOD_COLORS[method]}`}
        >
          {method}
        </span>
        <div className="flex-1 min-w-0">
          <code className="text-sm font-mono text-slate-800 dark:text-slate-200 break-all">
            {path}
          </code>
          <p className="text-sm text-slate-500 dark:text-slate-400 mt-1">{description}</p>
          {auth && (
            <span className="inline-flex items-center gap-1 mt-2 text-xs text-amber-600 dark:text-amber-400">
              <svg
                className="w-3 h-3"
                fill="none"
                viewBox="0 0 24 24"
                stroke="currentColor"
                strokeWidth={2}
              >
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  d="M12 15v2m-6 4h12a2 2 0 002-2v-6a2 2 0 00-2-2H6a2 2 0 00-2 2v6a2 2 0 002 2zm10-10V7a4 4 0 00-8 0v4h8z"
                />
              </svg>
              Requires auth
            </span>
          )}
        </div>
      </div>

      {(body || response) && (
        <div className="border-t border-slate-200 dark:border-slate-700 px-4 py-2 bg-slate-50 dark:bg-slate-800/50 flex gap-3">
          {body && (
            <button
              onClick={() => setShowBody((v) => !v)}
              className="text-xs text-blue-600 dark:text-blue-400 hover:underline"
            >
              {showBody ? 'Hide' : 'Show'} request body
            </button>
          )}
          {response && (
            <button
              onClick={() => setShowResponse((v) => !v)}
              className="text-xs text-blue-600 dark:text-blue-400 hover:underline"
            >
              {showResponse ? 'Hide' : 'Show'} example response
            </button>
          )}
        </div>
      )}

      {body && showBody && (
        <div className="px-4 pb-4 bg-slate-50 dark:bg-slate-800/50">
          <p className="text-xs text-slate-500 dark:text-slate-400 mb-2 font-semibold uppercase tracking-wide">
            Request Body
          </p>
          <CodeBlock code={body} language="json" />
        </div>
      )}

      {response && showResponse && (
        <div className="px-4 pb-4 bg-slate-50 dark:bg-slate-800/50">
          <p className="text-xs text-slate-500 dark:text-slate-400 mb-2 font-semibold uppercase tracking-wide">
            Response
          </p>
          <CodeBlock code={response} language="json" />
        </div>
      )}
    </div>
  );
}

// ─── Sidebar items ─────────────────────────────────────────────────────────────

const NAV_ITEMS = [
  { id: 'getting-started', label: 'Getting Started' },
  { id: 'auth', label: 'Authentication' },
  { id: 'bots', label: 'Bots' },
  { id: 'kb', label: 'Knowledge Base' },
  { id: 'chat', label: 'Chat' },
  { id: 'analytics', label: 'Analytics' },
  { id: 'leads', label: 'Leads' },
  { id: 'billing', label: 'Billing' },
];

// ─── DocsPage ─────────────────────────────────────────────────────────────────

export function DocsPage() {
  const [activeSection, setActiveSection] = useState('getting-started');
  const [baseCopied, setBaseCopied] = useState(false);
  const contentRef = useRef<HTMLDivElement>(null);

  const BASE_URL = 'https://supportai-5w2e.onrender.com';

  // Scroll-spy via IntersectionObserver
  useEffect(() => {
    const observers: IntersectionObserver[] = [];

    NAV_ITEMS.forEach(({ id }) => {
      const el = document.getElementById(id);
      if (!el) return;
      const obs = new IntersectionObserver(
        ([entry]) => {
          if (entry.isIntersecting) {
            setActiveSection(id);
          }
        },
        { rootMargin: '-20% 0px -70% 0px', threshold: 0 }
      );
      obs.observe(el);
      observers.push(obs);
    });

    return () => observers.forEach((o) => o.disconnect());
  }, []);

  function scrollTo(id: string) {
    setActiveSection(id);
    const el = document.getElementById(id);
    if (el) {
      el.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }
  }

  function SidebarLink({ id, label }: { id: string; label: string }) {
    const isActive = activeSection === id;
    return (
      <button
        onClick={() => scrollTo(id)}
        className={`w-full text-left px-3 py-2 rounded-lg text-sm transition-colors ${
          isActive
            ? 'bg-indigo-50 dark:bg-indigo-900/40 text-indigo-700 dark:text-indigo-300 font-medium'
            : 'text-slate-600 dark:text-slate-400 hover:bg-slate-100 dark:hover:bg-slate-800 hover:text-slate-900 dark:hover:text-slate-200'
        }`}
      >
        {label}
      </button>
    );
  }

  return (
    <div className="min-h-screen bg-slate-50 dark:bg-slate-900 text-slate-900 dark:text-slate-100">
      {/* ── Top Header ── */}
      <header className="sticky top-0 z-50 bg-white dark:bg-slate-900 border-b border-slate-200 dark:border-slate-700 px-6 py-3 flex items-center justify-between">
        <div className="flex items-center gap-3">
          <Link
            to="/"
            className="flex items-center gap-2 font-bold text-indigo-600 dark:text-indigo-400 text-lg"
          >
            <svg className="w-6 h-6" viewBox="0 0 24 24" fill="currentColor">
              <path d="M12 2C6.48 2 2 6.48 2 12s4.48 10 10 10 10-4.48 10-10S17.52 2 12 2zm-1 14H9V8h2v8zm4 0h-2V8h2v8z" />
            </svg>
            SupportAI
          </Link>
          <span className="text-slate-300 dark:text-slate-600">/</span>
          <span className="text-slate-600 dark:text-slate-400 text-sm font-medium">API Docs</span>
        </div>
        <a
          href="https://github.com/bibi231/supportai"
          target="_blank"
          rel="noopener noreferrer"
          className="flex items-center gap-2 text-sm text-slate-500 dark:text-slate-400 hover:text-slate-900 dark:hover:text-slate-100 transition-colors"
        >
          <svg className="w-5 h-5" viewBox="0 0 24 24" fill="currentColor">
            <path d="M12 .297c-6.63 0-12 5.373-12 12 0 5.303 3.438 9.8 8.205 11.385.6.113.82-.258.82-.577 0-.285-.01-1.04-.015-2.04-3.338.724-4.042-1.61-4.042-1.61C4.422 18.07 3.633 17.7 3.633 17.7c-1.087-.744.084-.729.084-.729 1.205.084 1.838 1.236 1.838 1.236 1.07 1.835 2.809 1.305 3.495.998.108-.776.417-1.305.76-1.605-2.665-.3-5.466-1.332-5.466-5.93 0-1.31.465-2.38 1.235-3.22-.135-.303-.54-1.523.105-3.176 0 0 1.005-.322 3.3 1.23.96-.267 1.98-.399 3-.405 1.02.006 2.04.138 3 .405 2.28-1.552 3.285-1.23 3.285-1.23.645 1.653.24 2.873.12 3.176.765.84 1.23 1.91 1.23 3.22 0 4.61-2.805 5.625-5.475 5.92.42.36.81 1.096.81 2.22 0 1.606-.015 2.896-.015 3.286 0 .315.21.69.825.57C20.565 22.092 24 17.592 24 12.297c0-6.627-5.373-12-12-12" />
          </svg>
          GitHub
        </a>
      </header>

      {/* ── Mobile tabs ── */}
      <div className="md:hidden overflow-x-auto border-b border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900">
        <div className="flex px-4 py-2 gap-2 min-w-max">
          {NAV_ITEMS.map(({ id, label }) => (
            <button
              key={id}
              onClick={() => scrollTo(id)}
              className={`px-3 py-1.5 rounded-lg text-xs font-medium whitespace-nowrap transition-colors ${
                activeSection === id
                  ? 'bg-indigo-600 text-white'
                  : 'bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-400'
              }`}
            >
              {label}
            </button>
          ))}
        </div>
      </div>

      <div className="max-w-7xl mx-auto flex">
        {/* ── Sidebar (desktop) ── */}
        <aside className="hidden md:block w-64 shrink-0 px-4 py-8">
          <nav style={{ position: 'sticky', top: '1rem' }}>
            <p className="text-xs font-semibold uppercase tracking-widest text-slate-400 dark:text-slate-500 mb-3 px-3">
              Contents
            </p>
            <div className="space-y-0.5">
              {NAV_ITEMS.map(({ id, label }) => (
                <SidebarLink key={id} id={id} label={label} />
              ))}
            </div>
          </nav>
        </aside>

        {/* ── Main content ── */}
        <main ref={contentRef} className="flex-1 min-w-0 px-4 md:px-8 py-8 space-y-16">
          {/* ── Hero ── */}
          <div className="pb-8 border-b border-slate-200 dark:border-slate-700">
            <div className="flex items-center gap-2 mb-4">
              <span className="px-2.5 py-1 rounded-full text-xs font-semibold bg-green-100 text-green-700 dark:bg-green-900/40 dark:text-green-400">
                REST API
              </span>
              <span className="px-2.5 py-1 rounded-full text-xs font-semibold bg-purple-100 text-purple-700 dark:bg-purple-900/40 dark:text-purple-400">
                Socket.IO
              </span>
            </div>
            <h1 className="text-4xl font-bold text-slate-900 dark:text-white mb-3">
              SupportAI API Reference
            </h1>
            <p className="text-lg text-slate-500 dark:text-slate-400 mb-6">
              Build AI-powered chatbots for Nigerian SMEs. RESTful API + Socket.IO.
            </p>
            <div className="flex items-center gap-2 bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl px-4 py-3 max-w-lg">
              <span className="text-xs font-semibold text-slate-400 uppercase tracking-wide shrink-0">
                Base URL
              </span>
              <code className="flex-1 text-sm font-mono text-indigo-600 dark:text-indigo-400 truncate">
                {BASE_URL}
              </code>
              <button
                onClick={() => {
                  navigator.clipboard.writeText(BASE_URL);
                  setBaseCopied(true);
                  setTimeout(() => setBaseCopied(false), 2000);
                }}
                className="shrink-0 px-2 py-1 text-xs bg-slate-100 dark:bg-slate-700 hover:bg-slate-200 dark:hover:bg-slate-600 text-slate-600 dark:text-slate-300 rounded-lg transition-colors"
              >
                {baseCopied ? 'Copied!' : 'Copy'}
              </button>
            </div>
          </div>

          {/* ──────────────────────────────────────────────────────────────── */}
          {/* GETTING STARTED */}
          {/* ──────────────────────────────────────────────────────────────── */}
          <section id="getting-started" className="scroll-mt-20">
            <h2 className="text-2xl font-bold mb-2">Getting Started</h2>
            <p className="text-slate-500 dark:text-slate-400 mb-6">
              SupportAI uses short-lived access tokens paired with long-lived refresh tokens.
            </p>

            <div className="grid sm:grid-cols-3 gap-4 mb-8">
              {[
                {
                  title: 'Bearer Token',
                  desc: 'Include Authorization: Bearer <accessToken> header on all protected requests.',
                },
                {
                  title: 'accessToken',
                  desc: 'Valid for 15 minutes. Use for all API calls.',
                },
                {
                  title: 'refreshToken',
                  desc: 'Valid for 30 days. Exchange for a new accessToken via POST /api/auth/refresh.',
                },
              ].map(({ title, desc }) => (
                <div
                  key={title}
                  className="bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl p-4"
                >
                  <p className="font-semibold text-sm mb-1">{title}</p>
                  <p className="text-xs text-slate-500 dark:text-slate-400">{desc}</p>
                </div>
              ))}
            </div>

            <h3 className="font-semibold text-lg mb-3">Quick-start: login → call → refresh</h3>
            <CodeBlock
              language="bash"
              code={`# 1. Login
curl -X POST ${BASE_URL}/api/auth/login \\
  -H "Content-Type: application/json" \\
  -d '{"email":"you@example.com","password":"secret"}'
# → { "accessToken": "eyJ...", "refreshToken": "eyJ..." }

# 2. Call a protected endpoint
ACCESS="eyJ..."
curl ${BASE_URL}/api/bot/list \\
  -H "Authorization: Bearer $ACCESS"

# 3. Refresh when the access token expires
REFRESH="eyJ..."
curl -X POST ${BASE_URL}/api/auth/refresh \\
  -H "Content-Type: application/json" \\
  -d '{"refreshToken":"'$REFRESH'"}'
# → { "accessToken": "eyJ...(new)" }`}
            />
            <p className="text-xs text-slate-400 dark:text-slate-500 mt-3">
              The SupportAI client SDK handles token refresh automatically — you only need manual
              refresh for server-to-server integrations.
            </p>
          </section>

          {/* ──────────────────────────────────────────────────────────────── */}
          {/* AUTHENTICATION */}
          {/* ──────────────────────────────────────────────────────────────── */}
          <section id="auth" className="scroll-mt-20">
            <h2 className="text-2xl font-bold mb-2">Authentication</h2>
            <p className="text-slate-500 dark:text-slate-400 mb-6">
              All auth endpoints live under <code className="font-mono text-sm">/api/auth</code>.
              No token required unless marked.
            </p>

            <EndpointCard
              method="POST"
              path="/api/auth/register"
              description="Create a new SupportAI account."
              body={JSON.stringify(
                {
                  email: 'ada@example.com',
                  password: 'Str0ng!Pass',
                  firstName: 'Ada',
                  lastName: 'Obi',
                  businessName: 'Obi Stores',
                  industry: 'retail',
                  phone: '+2348012345678',
                },
                null,
                2
              )}
              response={JSON.stringify(
                {
                  user: { id: 'usr_123', email: 'ada@example.com', firstName: 'Ada' },
                  accessToken: 'eyJ...',
                  refreshToken: 'eyJ...',
                },
                null,
                2
              )}
            />

            <EndpointCard
              method="POST"
              path="/api/auth/login"
              description="Authenticate with email and password."
              body={JSON.stringify({ email: 'ada@example.com', password: 'Str0ng!Pass' }, null, 2)}
              response={JSON.stringify(
                {
                  user: { id: 'usr_123', email: 'ada@example.com', plan: 'free' },
                  accessToken: 'eyJ...',
                  refreshToken: 'eyJ...',
                },
                null,
                2
              )}
            />

            <EndpointCard
              method="POST"
              path="/api/auth/google"
              description="Sign in with Google using an ID token from @react-oauth/google."
              body={JSON.stringify({ credential: '<Google ID token>' }, null, 2)}
              response={JSON.stringify(
                { user: { id: 'usr_456', email: 'ada@gmail.com' }, accessToken: 'eyJ...', refreshToken: 'eyJ...' },
                null,
                2
              )}
            />

            <EndpointCard
              method="POST"
              path="/api/auth/refresh"
              description="Exchange a valid refreshToken for a new accessToken."
              body={JSON.stringify({ refreshToken: 'eyJ...' }, null, 2)}
              response={JSON.stringify({ accessToken: 'eyJ...(new)' }, null, 2)}
            />

            <EndpointCard
              method="POST"
              path="/api/auth/logout"
              description="Invalidate the current session tokens."
              auth
            />
          </section>

          {/* ──────────────────────────────────────────────────────────────── */}
          {/* BOTS */}
          {/* ──────────────────────────────────────────────────────────────── */}
          <section id="bots" className="scroll-mt-20">
            <h2 className="text-2xl font-bold mb-2">Bots</h2>
            <p className="text-slate-500 dark:text-slate-400 mb-6">
              Create and manage AI chatbot configurations.
            </p>

            <EndpointCard
              method="GET"
              path="/api/bot/list"
              description="List all bots owned by the authenticated user."
              auth
              response={JSON.stringify(
                [{ id: 'bot_1', name: 'Sales Bot', isActive: true, createdAt: '2025-01-01' }],
                null,
                2
              )}
            />

            <EndpointCard
              method="POST"
              path="/api/bot/create"
              description="Create a new bot."
              auth
              body={JSON.stringify(
                {
                  name: 'Support Bot',
                  primaryColor: '#6366f1',
                  languages: ['en', 'yo'],
                  tone: 'friendly',
                  greeting: 'Hi! How can I help you today?',
                  fallbackMessage: "I'm not sure about that. Let me connect you with a human.",
                },
                null,
                2
              )}
              response={JSON.stringify(
                { id: 'bot_abc', name: 'Support Bot', isActive: false, widgetToken: 'wt_xyz' },
                null,
                2
              )}
            />

            <EndpointCard
              method="GET"
              path="/api/bot/:id"
              description="Get full bot configuration details."
              auth
              response={JSON.stringify(
                {
                  id: 'bot_abc',
                  name: 'Support Bot',
                  primaryColor: '#6366f1',
                  languages: ['en', 'yo'],
                  tone: 'friendly',
                  greeting: 'Hi!',
                  fallbackMessage: "I'm not sure.",
                  isActive: true,
                  widgetToken: 'wt_xyz',
                  createdAt: '2025-01-15T10:00:00Z',
                },
                null,
                2
              )}
            />

            <EndpointCard
              method="PUT"
              path="/api/bot/:id"
              description="Update bot configuration (partial update supported)."
              auth
              body={JSON.stringify({ name: 'Updated Name', tone: 'professional' }, null, 2)}
              response={JSON.stringify({ id: 'bot_abc', name: 'Updated Name', tone: 'professional' }, null, 2)}
            />

            <EndpointCard
              method="DELETE"
              path="/api/bot/:id"
              description="Permanently delete a bot and all its knowledge base data."
              auth
              response={JSON.stringify({ message: 'Bot deleted successfully' }, null, 2)}
            />

            <EndpointCard
              method="GET"
              path="/api/bot/:id/health"
              description="Check the operational health of a bot."
              auth
              response={JSON.stringify(
                {
                  status: 'online',
                  issues: [],
                  chunksCount: 42,
                  isActive: true,
                },
                null,
                2
              )}
            />
            <div className="bg-slate-100 dark:bg-slate-800 rounded-xl px-4 py-3 text-sm text-slate-600 dark:text-slate-400 mb-4">
              <strong>status</strong> values: <code className="font-mono">online</code> — all systems
              operational; <code className="font-mono">degraded</code> — missing knowledge base or
              embedding issues; <code className="font-mono">offline</code> — bot deactivated.
            </div>
          </section>

          {/* ──────────────────────────────────────────────────────────────── */}
          {/* KNOWLEDGE BASE */}
          {/* ──────────────────────────────────────────────────────────────── */}
          <section id="kb" className="scroll-mt-20">
            <h2 className="text-2xl font-bold mb-2">Knowledge Base</h2>
            <p className="text-slate-500 dark:text-slate-400 mb-6">
              Upload and manage the text chunks used for bot retrieval-augmented generation (RAG).
              Embeddings are generated automatically.
            </p>

            <EndpointCard
              method="GET"
              path="/api/kb/:botId"
              description="Retrieve all knowledge chunks for a bot (embeddings excluded)."
              auth
              response={JSON.stringify(
                [
                  { id: 'chunk_1', text: 'We deliver within Lagos in 24 hours.', source: 'faq.txt', createdAt: '2025-02-01' },
                ],
                null,
                2
              )}
            />

            <EndpointCard
              method="POST"
              path="/api/kb/:botId/upload"
              description="Upload text to the knowledge base. Set replace=true to replace all existing chunks, or false to append."
              auth
              body={JSON.stringify(
                { text: 'We offer free shipping on orders above ₦5,000.', source: 'shipping-policy.txt', replace: false },
                null,
                2
              )}
              response={JSON.stringify(
                { chunksCreated: 3, totalChunks: 45, message: 'Knowledge base updated' },
                null,
                2
              )}
            />

            <EndpointCard
              method="PUT"
              path="/api/kb/:botId/chunk/:chunkId"
              description="Update the text of a specific chunk. Automatically regenerates the embedding."
              auth
              body={JSON.stringify(
                { text: 'We offer free shipping on orders above ₦7,500.' },
                null,
                2
              )}
              response={JSON.stringify({ id: 'chunk_1', text: 'We offer free shipping on orders above ₦7,500.' }, null, 2)}
            />

            <EndpointCard
              method="DELETE"
              path="/api/kb/:botId/chunk/:chunkId"
              description="Delete a specific knowledge chunk."
              auth
              response={JSON.stringify({ message: 'Chunk deleted' }, null, 2)}
            />
          </section>

          {/* ──────────────────────────────────────────────────────────────── */}
          {/* CHAT */}
          {/* ──────────────────────────────────────────────────────────────── */}
          <section id="chat" className="scroll-mt-20">
            <h2 className="text-2xl font-bold mb-2">Chat</h2>
            <p className="text-slate-500 dark:text-slate-400 mb-6">
              Chat responses are streamed over Socket.IO. A REST endpoint provides the initial bot
              config for widget initialisation.
            </p>

            <EndpointCard
              method="GET"
              path="/api/chat/config/:botId"
              description="Fetch public bot config for widget initialisation. No authentication required."
              response={JSON.stringify(
                {
                  botId: 'bot_abc',
                  name: 'Support Bot',
                  primaryColor: '#6366f1',
                  greeting: 'Hi! How can I help?',
                  languages: ['en'],
                },
                null,
                2
              )}
            />

            <div className="bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl p-5 mb-4">
              <h3 className="font-semibold mb-1">Socket.IO — Connection</h3>
              <p className="text-sm text-slate-500 dark:text-slate-400 mb-3">
                Connect to <code className="font-mono">{BASE_URL}</code>. No special auth header
                required for the socket connection itself.
              </p>

              <h4 className="text-sm font-semibold text-slate-700 dark:text-slate-300 mb-1">
                Events emitted by client
              </h4>
              <div className="space-y-2 mb-4">
                {[
                  { event: 'join', payload: '{ botId, sessionId }', desc: 'Join a chat session room.' },
                  {
                    event: 'chat:message',
                    payload: '{ botId, sessionId, message }',
                    desc: 'Send a user message. The server streams a response.',
                  },
                ].map(({ event, payload, desc }) => (
                  <div
                    key={event}
                    className="flex items-start gap-3 bg-slate-50 dark:bg-slate-700/50 rounded-lg px-3 py-2"
                  >
                    <code className="font-mono text-xs text-purple-600 dark:text-purple-400 shrink-0">
                      {event}
                    </code>
                    <code className="font-mono text-xs text-slate-500 dark:text-slate-400 shrink-0">
                      {payload}
                    </code>
                    <span className="text-xs text-slate-500 dark:text-slate-400">{desc}</span>
                  </div>
                ))}
              </div>

              <h4 className="text-sm font-semibold text-slate-700 dark:text-slate-300 mb-1">
                Events received from server
              </h4>
              <div className="space-y-2">
                {[
                  { event: 'chat:chunk', payload: '{ chunk }', desc: 'Streamed token from the AI response.' },
                  { event: 'chat:done', payload: '—', desc: 'Response stream complete.' },
                  { event: 'chat:error', payload: '{ message }', desc: 'Error during generation.' },
                ].map(({ event, payload, desc }) => (
                  <div
                    key={event}
                    className="flex items-start gap-3 bg-slate-50 dark:bg-slate-700/50 rounded-lg px-3 py-2"
                  >
                    <code className="font-mono text-xs text-green-600 dark:text-green-400 shrink-0">
                      {event}
                    </code>
                    <code className="font-mono text-xs text-slate-500 dark:text-slate-400 shrink-0">
                      {payload}
                    </code>
                    <span className="text-xs text-slate-500 dark:text-slate-400">{desc}</span>
                  </div>
                ))}
              </div>
            </div>

            <h3 className="font-semibold text-lg mb-3">JavaScript example (socket.io-client)</h3>
            <CodeBlock
              language="javascript"
              code={`import { io } from 'socket.io-client';

const socket = io('${BASE_URL}');
const botId = 'bot_abc';
const sessionId = crypto.randomUUID();

// 1. Join the session room
socket.emit('join', { botId, sessionId });

// 2. Send a message
socket.emit('chat:message', {
  botId,
  sessionId,
  message: 'What are your delivery times?',
});

// 3. Stream the response
let reply = '';
socket.on('chat:chunk', ({ chunk }) => {
  reply += chunk;
  process.stdout.write(chunk); // or update UI
});

socket.on('chat:done', () => {
  console.log('\\nFull reply:', reply);
});

socket.on('chat:error', ({ message }) => {
  console.error('Error:', message);
});`}
            />
          </section>

          {/* ──────────────────────────────────────────────────────────────── */}
          {/* ANALYTICS */}
          {/* ──────────────────────────────────────────────────────────────── */}
          <section id="analytics" className="scroll-mt-20">
            <h2 className="text-2xl font-bold mb-2">Analytics</h2>
            <p className="text-slate-500 dark:text-slate-400 mb-6">
              Dashboard metrics and conversation history.
            </p>

            <EndpointCard
              method="GET"
              path="/api/analytics/overview"
              description="Aggregate overview metrics for the authenticated user's bots."
              auth
              response={JSON.stringify(
                {
                  totalConversations: 1284,
                  totalLeads: 97,
                  resolvedRate: 0.78,
                  avgResponseTime: 1.4,
                  activeToday: 23,
                  leadsToday: 5,
                },
                null,
                2
              )}
            />

            <EndpointCard
              method="GET"
              path="/api/conversations?page=1&limit=10&botId="
              description="Paginated list of conversations. Filter by botId (optional)."
              auth
              response={JSON.stringify(
                {
                  data: [{ id: 'conv_1', botId: 'bot_abc', messageCount: 8, createdAt: '2025-05-20' }],
                  total: 1284,
                  page: 1,
                  totalPages: 129,
                },
                null,
                2
              )}
            />

            <EndpointCard
              method="GET"
              path="/api/conversations/:id"
              description="Get a single conversation with its full message history."
              auth
              response={JSON.stringify(
                {
                  id: 'conv_1',
                  botId: 'bot_abc',
                  messages: [
                    { role: 'user', content: 'What are your hours?', timestamp: '2025-05-20T10:00:00Z' },
                    { role: 'assistant', content: 'We are open 9am–6pm Monday–Saturday.', timestamp: '2025-05-20T10:00:01Z' },
                  ],
                },
                null,
                2
              )}
            />
          </section>

          {/* ──────────────────────────────────────────────────────────────── */}
          {/* LEADS */}
          {/* ──────────────────────────────────────────────────────────────── */}
          <section id="leads" className="scroll-mt-20">
            <h2 className="text-2xl font-bold mb-2">Leads</h2>
            <p className="text-slate-500 dark:text-slate-400 mb-6">
              Visitors who provided contact information during a chat session are captured as leads.
            </p>

            <EndpointCard
              method="GET"
              path="/api/leads?page=1&limit=10"
              description="Paginated list of leads captured across all bots."
              auth
              response={JSON.stringify(
                {
                  data: [
                    { id: 'lead_1', name: 'Emeka', email: 'emeka@email.com', phone: '+2348011223344', status: 'new', createdAt: '2025-05-21' },
                  ],
                  total: 97,
                  page: 1,
                  totalPages: 10,
                },
                null,
                2
              )}
            />

            <EndpointCard
              method="PATCH"
              path="/api/leads/:id/status"
              description="Update the CRM status of a lead."
              auth
              body={JSON.stringify({ status: 'contacted' }, null, 2)}
              response={JSON.stringify(
                { id: 'lead_1', status: 'contacted', updatedAt: '2025-05-25T09:00:00Z' },
                null,
                2
              )}
            />
            <div className="bg-slate-100 dark:bg-slate-800 rounded-xl px-4 py-3 text-sm text-slate-600 dark:text-slate-400">
              <strong>status</strong> values:{' '}
              <code className="font-mono">new</code> |{' '}
              <code className="font-mono">contacted</code> |{' '}
              <code className="font-mono">converted</code>
            </div>
          </section>

          {/* ──────────────────────────────────────────────────────────────── */}
          {/* BILLING */}
          {/* ──────────────────────────────────────────────────────────────── */}
          <section id="billing" className="scroll-mt-20">
            <h2 className="text-2xl font-bold mb-2">Billing</h2>
            <p className="text-slate-500 dark:text-slate-400 mb-6">
              Manage subscription plans and check usage limits.
            </p>

            <EndpointCard
              method="GET"
              path="/api/billing/info"
              description="Get current plan, usage counters, and plan limits."
              auth
              response={JSON.stringify(
                {
                  plan: 'free',
                  usage: { bots: 1, chats: 120 },
                  limits: { bots: 1, chats: 200 },
                },
                null,
                2
              )}
            />

            <EndpointCard
              method="POST"
              path="/api/billing/upgrade"
              description="Upgrade to a paid plan."
              auth
              body={JSON.stringify({ plan: 'pro' }, null, 2)}
              response={JSON.stringify(
                { plan: 'pro', message: 'Upgraded to pro successfully', effectiveDate: '2025-05-25' },
                null,
                2
              )}
            />

            <EndpointCard
              method="POST"
              path="/api/billing/downgrade"
              description="Downgrade to the free plan at the end of the current billing period."
              auth
              response={JSON.stringify(
                { plan: 'free', message: 'Downgrade scheduled', effectiveDate: '2025-06-25' },
                null,
                2
              )}
            />

            <div className="bg-slate-100 dark:bg-slate-800 rounded-xl px-4 py-3 text-sm text-slate-600 dark:text-slate-400 mt-4">
              <strong>plan</strong> values: <code className="font-mono">free</code> |{' '}
              <code className="font-mono">pro</code> |{' '}
              <code className="font-mono">enterprise</code>
            </div>
          </section>

          {/* ── Footer spacer ── */}
          <div className="h-24" />
        </main>
      </div>
    </div>
  );
}
