import {
  BookOpen,
  Brain,
  Check,
  ChevronDown,
  FilePlus2,
  FolderOpen,
  MessageSquareText,
  PanelRightClose,
  PanelRightOpen,
  Search,
  Sparkles,
  Upload,
} from "lucide-react";
import { useMemo, useState } from "react";

type LibraryType = "work" | "collection" | "outline";
type CompanionMode = "reference" | "feedback";

type LibraryItem = {
  id: string;
  title: string;
  type: LibraryType;
  meta: string;
  words: number;
};

type ChatMessage = {
  id: number;
  role: "user" | "assistant";
  body: string;
};

const libraryItems: LibraryItem[] = [
  {
    id: "water-planet",
    title: "Watery Planet Outline",
    type: "outline",
    meta: "Sci-fi / Eridani system",
    words: 1840,
  },
  {
    id: "rebel-heir",
    title: "The Rebel Heir",
    type: "work",
    meta: "Draft 2 / Chapter 4",
    words: 12640,
  },
  {
    id: "salt-cities",
    title: "Salt Cities Cycle",
    type: "collection",
    meta: "3 works / shared continuity",
    words: 41220,
  },
];

const feedbackPresets = ["Style", "Theme", "Story", "Continuity"];

const starterText = `Takes place on a watery planet in the Eridani system.

The protagonist is an orphan, descended from a rebel army that vanished beneath the floating cities after the failed uprising. The ocean is shallow enough for ruins to break the surface during seasonal tides, but deep enough that most people think of history as something drowned.

In chapter four, she finds an old signal buoy that still recognizes her family name.`;

const initialMessages: ChatMessage[] = [
  {
    id: 1,
    role: "assistant",
    body: "Select text in the draft, choose context, then ask for reference help or feedback.",
  },
];

export function App() {
  const [selectedItemId, setSelectedItemId] = useState("water-planet");
  const [documentText, setDocumentText] = useState(starterText);
  const [companionOpen, setCompanionOpen] = useState(true);
  const [mode, setMode] = useState<CompanionMode>("reference");
  const [selectedContext, setSelectedContext] = useState<string[]>([
    "water-planet",
  ]);
  const [messages, setMessages] = useState<ChatMessage[]>(initialMessages);
  const [prompt, setPrompt] = useState("");

  const selectedItem = libraryItems.find((item) => item.id === selectedItemId);
  const wordCount = useMemo(
    () => documentText.trim().split(/\s+/).filter(Boolean).length,
    [documentText],
  );

  function toggleContext(itemId: string) {
    setSelectedContext((current) =>
      current.includes(itemId)
        ? current.filter((id) => id !== itemId)
        : [...current, itemId],
    );
  }

  function sendMessage() {
    const trimmed = prompt.trim();
    if (!trimmed) {
      return;
    }

    setMessages((current) => [
      ...current,
      { id: Date.now(), role: "user", body: trimmed },
      {
        id: Date.now() + 1,
        role: "assistant",
        body:
          mode === "reference"
            ? "Reference mode would combine your selection, chosen library context, and project memory before asking the selected model for grounded ideas."
            : "Feedback mode would critique the chosen passage against the work and collection context, then keep suggestions separate from your draft.",
      },
    ]);
    setPrompt("");
  }

  return (
    <main className="app-shell">
      <aside className="library-pane" aria-label="Library">
        <div className="brand-row">
          <div>
            <p className="eyebrow">Writing Companion</p>
            <h1>Library</h1>
          </div>
          <button className="icon-button" aria-label="Create new item">
            <FilePlus2 size={18} />
          </button>
        </div>

        <label className="search-box">
          <Search size={17} />
          <input placeholder="Search works, notes, outlines" />
        </label>

        <div className="import-row">
          <button>
            <Upload size={16} />
            Import
          </button>
          <button>
            <FolderOpen size={16} />
            Drive
          </button>
        </div>

        <nav className="library-list">
          {libraryItems.map((item) => (
            <button
              className={item.id === selectedItemId ? "active" : ""}
              key={item.id}
              onClick={() => setSelectedItemId(item.id)}
            >
              <span className="item-icon">
                {item.type === "collection" ? (
                  <BookOpen size={17} />
                ) : (
                  <MessageSquareText size={17} />
                )}
              </span>
              <span>
                <strong>{item.title}</strong>
                <small>{item.meta}</small>
              </span>
            </button>
          ))}
        </nav>
      </aside>

      <section className="editor-pane" aria-label="Editor">
        <header className="editor-toolbar">
          <div>
            <p className="eyebrow">{selectedItem?.meta}</p>
            <h2>{selectedItem?.title}</h2>
          </div>
          <div className="toolbar-actions">
            <span>{wordCount.toLocaleString()} words</span>
            <button onClick={() => setCompanionOpen((open) => !open)}>
              {companionOpen ? (
                <PanelRightClose size={17} />
              ) : (
                <PanelRightOpen size={17} />
              )}
              Companion
            </button>
          </div>
        </header>

        <textarea
          className="editor-surface"
          value={documentText}
          onChange={(event) => setDocumentText(event.target.value)}
          spellCheck
          aria-label="Document text"
        />
      </section>

      {companionOpen ? (
        <aside className="companion-pane" aria-label="AI companion">
          <header className="companion-header">
            <div>
              <p className="eyebrow">AI Companion</p>
              <h2>Context-aware help</h2>
            </div>
            <Sparkles size={20} />
          </header>

          <div className="mode-toggle" role="tablist" aria-label="Companion mode">
            <button
              className={mode === "reference" ? "active" : ""}
              onClick={() => setMode("reference")}
              role="tab"
              aria-selected={mode === "reference"}
            >
              <Brain size={16} />
              Reference
            </button>
            <button
              className={mode === "feedback" ? "active" : ""}
              onClick={() => setMode("feedback")}
              role="tab"
              aria-selected={mode === "feedback"}
            >
              <MessageSquareText size={16} />
              Feedback
            </button>
          </div>

          <section className="context-panel">
            <button className="section-trigger">
              Context packet
              <ChevronDown size={16} />
            </button>
            {libraryItems.map((item) => (
              <label key={item.id} className="context-choice">
                <input
                  type="checkbox"
                  checked={selectedContext.includes(item.id)}
                  onChange={() => toggleContext(item.id)}
                />
                <span>
                  <strong>{item.title}</strong>
                  <small>{item.words.toLocaleString()} words</small>
                </span>
                {selectedContext.includes(item.id) ? <Check size={16} /> : null}
              </label>
            ))}
          </section>

          {mode === "feedback" ? (
            <section className="preset-row" aria-label="Feedback presets">
              {feedbackPresets.map((preset) => (
                <button key={preset}>{preset}</button>
              ))}
            </section>
          ) : null}

          <section className="chat-log" aria-label="Conversation">
            {messages.map((message) => (
              <article className={message.role} key={message.id}>
                <span>{message.role === "assistant" ? "Companion" : "You"}</span>
                <p>{message.body}</p>
              </article>
            ))}
          </section>

          <form
            className="chat-input"
            onSubmit={(event) => {
              event.preventDefault();
              sendMessage();
            }}
          >
            <textarea
              value={prompt}
              onChange={(event) => setPrompt(event.target.value)}
              placeholder={
                mode === "reference"
                  ? "Ask for background, connections, or ideas..."
                  : "Ask for critique on style, theme, pacing..."
              }
              aria-label="Message"
            />
            <button type="submit">Send</button>
          </form>
        </aside>
      ) : null}
    </main>
  );
}
