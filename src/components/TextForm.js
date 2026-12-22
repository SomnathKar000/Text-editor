import React, { useMemo, useRef, useState } from "react";
import PropTypes from "prop-types";
import {
  CloseIcon,
  ColumnsIcon,
  CopyIcon,
  DownloadIcon,
  RedoIcon,
  SearchIcon,
  TrashIcon,
  UndoIcon,
} from "./Icons";

const MAX_HISTORY = 100;
const TYPING_COALESCE_MS = 600;

const escapeRegExp = (value) => value.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");

const toTitleCase = (str) =>
  str
    .toLowerCase()
    .replace(/(^|[\s\-/([{])([a-z])/g, (_, sep, char) => sep + char.toUpperCase());

const toSentenceCase = (str) =>
  str
    .toLowerCase()
    .replace(
      /(^\s*|[.!?]\s+|\n\s*)([a-z])/g,
      (_, sep, char) => sep + char.toUpperCase()
    );

const cleanExtraSpaces = (str) =>
  str
    .replace(/[ \t]+/g, " ")
    .replace(/ *\n */g, "\n")
    .replace(/\n{3,}/g, "\n\n")
    .trim();

const formatReadTime = (words, wpm) => {
  if (words === 0) return "0 min";
  const minutes = words / wpm;
  if (minutes < 1) return "< 1 min";
  const rounded = Math.ceil(minutes);
  return `${rounded} min`;
};

const getTextStats = (text) => {
  const trimmed = text.trim();
  const words = trimmed === "" ? 0 : trimmed.split(/\s+/).length;
  const characters = text.length;
  const charsNoSpaces = text.replace(/\s/g, "").length;
  const sentences =
    trimmed === ""
      ? 0
      : trimmed.split(/[.!?]+/).filter((part) => part.trim().length > 0).length;
  const paragraphs =
    trimmed === ""
      ? 0
      : trimmed.split(/\n\s*\n/).filter((part) => part.trim().length > 0).length;
  const lines = text === "" ? 0 : text.split(/\n/).length;

  return {
    words,
    characters,
    charsNoSpaces,
    sentences,
    paragraphs,
    lines,
    readTime: formatReadTime(words, 200),
    speakTime: formatReadTime(words, 130),
  };
};

export default function TextForm({
  title = "Text Editor",
  subtitle = "Write, clean, and transform text in real time.",
  showAlert,
  splitView = false,
  onToggleSplitView,
}) {
  const [history, setHistory] = useState({ entries: [""], index: 0 });
  const [isMono, setIsMono] = useState(false);
  const [showFindBar, setShowFindBar] = useState(false);
  const [findQuery, setFindQuery] = useState("");
  const [replaceValue, setReplaceValue] = useState("");
  const [caseSensitive, setCaseSensitive] = useState(false);

  const lastTypedAtRef = useRef(0);
  const textareaRef = useRef(null);

  const text = history.entries[history.index];
  const isEmpty = text.length === 0;
  const canUndo = history.index > 0;
  const canRedo = history.index < history.entries.length - 1;

  const stats = useMemo(() => getTextStats(text), [text]);

  const matchCount = useMemo(() => {
    if (!findQuery) return 0;
    const flags = caseSensitive ? "g" : "gi";
    const regex = new RegExp(escapeRegExp(findQuery), flags);
    const matches = text.match(regex);
    return matches ? matches.length : 0;
  }, [text, findQuery, caseSensitive]);

  const commitChange = (nextText, alertMessage, noOpMessage) => {
    lastTypedAtRef.current = 0;
    if (nextText === text) {
      if (noOpMessage) {
        showAlert(noOpMessage, "info");
      }
      return;
    }

    setHistory((prev) => {
      const sliced = prev.entries.slice(0, prev.index + 1);
      sliced.push(nextText);
      const bounded =
        sliced.length > MAX_HISTORY ? sliced.slice(sliced.length - MAX_HISTORY) : sliced;
      return {
        entries: bounded,
        index: bounded.length - 1,
      };
    });

    if (alertMessage) {
      showAlert(alertMessage, "success");
    }
  };

  const handleTextChange = (event) => {
    const nextText = event.target.value;
    const now = Date.now();
    const shouldCoalesce =
      lastTypedAtRef.current > 0 && now - lastTypedAtRef.current < TYPING_COALESCE_MS;
    lastTypedAtRef.current = now;

    setHistory((prev) => {
      const base = prev.entries.slice(0, prev.index + 1);
      if (shouldCoalesce && prev.index > 0) {
        base[base.length - 1] = nextText;
        return { entries: base, index: base.length - 1 };
      }
      base.push(nextText);
      const bounded =
        base.length > MAX_HISTORY ? base.slice(base.length - MAX_HISTORY) : base;
      return { entries: bounded, index: bounded.length - 1 };
    });
  };

  const handleUndo = () => {
    if (!canUndo) return;
    lastTypedAtRef.current = 0;
    setHistory((prev) => ({
      ...prev,
      index: Math.max(0, prev.index - 1),
    }));
  };

  const handleRedo = () => {
    if (!canRedo) return;
    lastTypedAtRef.current = 0;
    setHistory((prev) => ({
      ...prev,
      index: Math.min(prev.entries.length - 1, prev.index + 1),
    }));
  };

  const handleKeyDown = (event) => {
    const modifier = event.ctrlKey || event.metaKey;
    if (!modifier) return;

    const key = event.key.toLowerCase();
    if (key === "z" && !event.shiftKey) {
      event.preventDefault();
      handleUndo();
    } else if ((key === "z" && event.shiftKey) || key === "y") {
      event.preventDefault();
      handleRedo();
    } else if (key === "f") {
      event.preventDefault();
      setShowFindBar(true);
    }
  };

  const handleUppercase = () =>
    commitChange(
      text.toUpperCase(),
      "Converted to uppercase",
      "Text is already uppercase"
    );

  const handleLowercase = () =>
    commitChange(
      text.toLowerCase(),
      "Converted to lowercase",
      "Text is already lowercase"
    );

  const handleTitleCase = () =>
    commitChange(
      toTitleCase(text),
      "Converted to title case",
      "Text is already in title case"
    );

  const handleSentenceCase = () =>
    commitChange(
      toSentenceCase(text),
      "Converted to sentence case",
      "Text is already in sentence case"
    );

  const handleTrimSpaces = () =>
    commitChange(
      cleanExtraSpaces(text),
      "Extra spaces removed",
      "No extra spaces found"
    );

  const handleClear = () => commitChange("", "Text cleared");

  const handleCopy = async () => {
    if (isEmpty) return;
    try {
      if (navigator.clipboard && navigator.clipboard.writeText) {
        await navigator.clipboard.writeText(text);
      } else {
        const el = textareaRef.current;
        if (!el) throw new Error("Editor unavailable");
        el.select();
        const copied = document.execCommand("copy");
        el.setSelectionRange(el.value.length, el.value.length);
        if (!copied) throw new Error("Copy command failed");
      }
      showAlert("Copied to clipboard", "success");
    } catch {
      showAlert("Could not copy text to clipboard", "danger");
    }
  };

  const handleDownload = () => {
    if (isEmpty) return;
    const blob = new Blob([text], { type: "text/plain;charset=utf-8" });
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.href = url;
    link.download = "textutils-document.txt";
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(url);
    showAlert("Downloaded as textutils-document.txt", "success");
  };

  const handleReplaceAll = () => {
    if (!findQuery) {
      showAlert("Enter text to find first", "info");
      return;
    }
    if (matchCount === 0) {
      showAlert(`No matches found for "${findQuery}"`, "warning");
      return;
    }
    const flags = caseSensitive ? "g" : "gi";
    const regex = new RegExp(escapeRegExp(findQuery), flags);
    const replaced = text.replace(regex, () => replaceValue);
    commitChange(
      replaced,
      `Replaced ${matchCount} ${matchCount === 1 ? "occurrence" : "occurrences"}`
    );
  };

  return (
    <section aria-labelledby="editor-heading">
      <div className="page-header">
        <div>
          <h1 id="editor-heading" className="page-title">
            {title}
          </h1>
          <p className="page-subtitle">{subtitle}</p>
        </div>

        <div className="header-controls">
          <button
            type="button"
            id="toggle-mono"
            className={`segmented-btn${isMono ? " segmented-btn--active" : ""}`}
            onClick={() => setIsMono((prev) => !prev)}
            aria-pressed={isMono}
            title="Toggle monospace font"
          >
            Mono
          </button>

          {onToggleSplitView && (
            <button
              type="button"
              id="toggle-split"
              className={`segmented-btn split-toggle${
                splitView ? " segmented-btn--active" : ""
              }`}
              onClick={onToggleSplitView}
              aria-pressed={splitView}
              title="Toggle side-by-side live preview"
            >
              <ColumnsIcon size={15} />
              <span>Split view</span>
            </button>
          )}
        </div>
      </div>

      <div className={`workspace-grid${splitView ? " workspace-grid--split" : ""}`}>
        <div className="editor-card">
          <div className="toolbar" role="toolbar" aria-label="Text formatting tools">
            <div className="toolbar-group">
              <button
                type="button"
                id="btn-uppercase"
                className="tool-btn"
                onClick={handleUppercase}
                disabled={isEmpty}
                title="Convert text to uppercase"
              >
                UPPERCASE
              </button>
              <button
                type="button"
                id="btn-lowercase"
                className="tool-btn"
                onClick={handleLowercase}
                disabled={isEmpty}
                title="Convert text to lowercase"
              >
                lowercase
              </button>
              <button
                type="button"
                id="btn-titlecase"
                className="tool-btn"
                onClick={handleTitleCase}
                disabled={isEmpty}
                title="Capitalize the first letter of each word"
              >
                Title Case
              </button>
              <button
                type="button"
                id="btn-sentencecase"
                className="tool-btn"
                onClick={handleSentenceCase}
                disabled={isEmpty}
                title="Capitalize the first letter of each sentence"
              >
                Sentence case
              </button>
              <span className="toolbar-divider" aria-hidden="true" />
              <button
                type="button"
                id="btn-trim-spaces"
                className="tool-btn"
                onClick={handleTrimSpaces}
                disabled={isEmpty}
                title="Collapse extra spaces and blank lines"
              >
                Trim Spaces
              </button>
              <button
                type="button"
                id="btn-toggle-find"
                className={`tool-btn${showFindBar ? " tool-btn--active" : ""}`}
                onClick={() => setShowFindBar((prev) => !prev)}
                aria-expanded={showFindBar}
                aria-controls="find-replace-bar"
                title="Find and replace (Ctrl+F)"
              >
                <SearchIcon size={14} />
                <span>Find</span>
              </button>
            </div>

            <div className="toolbar-group">
              <button
                type="button"
                id="btn-undo"
                className="tool-btn tool-btn--icon"
                onClick={handleUndo}
                disabled={!canUndo}
                aria-label="Undo"
                title="Undo (Ctrl+Z)"
              >
                <UndoIcon size={15} />
              </button>
              <button
                type="button"
                id="btn-redo"
                className="tool-btn tool-btn--icon"
                onClick={handleRedo}
                disabled={!canRedo}
                aria-label="Redo"
                title="Redo (Ctrl+Shift+Z)"
              >
                <RedoIcon size={15} />
              </button>
              <span className="toolbar-divider" aria-hidden="true" />
              <button
                type="button"
                id="btn-copy"
                className="tool-btn"
                onClick={handleCopy}
                disabled={isEmpty}
                title="Copy text to clipboard"
              >
                <CopyIcon size={14} />
                <span>Copy</span>
              </button>
              <button
                type="button"
                id="btn-download"
                className="tool-btn tool-btn--icon"
                onClick={handleDownload}
                disabled={isEmpty}
                aria-label="Download as text file"
                title="Download .txt"
              >
                <DownloadIcon size={15} />
              </button>
              <button
                type="button"
                id="btn-clear"
                className="tool-btn tool-btn--danger"
                onClick={handleClear}
                disabled={isEmpty}
                title="Clear editor text"
              >
                <TrashIcon size={14} />
                <span>Clear</span>
              </button>
            </div>
          </div>

          {showFindBar && (
            <div className="find-bar" id="find-replace-bar" role="region" aria-label="Find and replace">
              <label htmlFor="find-input" className="sr-only">
                Find text
              </label>
              <input
                id="find-input"
                type="text"
                className="find-input"
                placeholder="Find..."
                value={findQuery}
                onChange={(e) => setFindQuery(e.target.value)}
                onKeyDown={(e) => {
                  if (e.key === "Escape") setShowFindBar(false);
                }}
              />
              <button
                type="button"
                id="btn-case-sensitive"
                className={`case-toggle${caseSensitive ? " case-toggle--active" : ""}`}
                onClick={() => setCaseSensitive((prev) => !prev)}
                aria-pressed={caseSensitive}
                title="Toggle case sensitivity"
                aria-label="Match case"
              >
                Aa
              </button>
              <label htmlFor="replace-input" className="sr-only">
                Replace with
              </label>
              <input
                id="replace-input"
                type="text"
                className="find-input"
                placeholder="Replace with..."
                value={replaceValue}
                onChange={(e) => setReplaceValue(e.target.value)}
                onKeyDown={(e) => {
                  if (e.key === "Enter") handleReplaceAll();
                  if (e.key === "Escape") setShowFindBar(false);
                }}
              />
              <span className="find-match-count" id="find-match-count">
                {findQuery
                  ? `${matchCount} ${matchCount === 1 ? "match" : "matches"}`
                  : "0 matches"}
              </span>
              <button
                type="button"
                id="btn-replace-all"
                className="tool-btn tool-btn--primary"
                onClick={handleReplaceAll}
                disabled={!findQuery || matchCount === 0}
              >
                Replace All
              </button>
              <button
                type="button"
                className="tool-btn tool-btn--icon tool-btn--subtle"
                onClick={() => setShowFindBar(false)}
                aria-label="Close find and replace"
              >
                <CloseIcon size={15} />
              </button>
            </div>
          )}

          <label htmlFor="editor-textarea" className="sr-only">
            Text editor input
          </label>
          <textarea
            ref={textareaRef}
            id="editor-textarea"
            className={`editor-textarea${isMono ? " editor-textarea--mono" : ""}`}
            value={text}
            onChange={handleTextChange}
            onKeyDown={handleKeyDown}
            rows={splitView ? 14 : 10}
            placeholder="Start typing or paste your text here..."
          />

          <div className="status-bar" aria-live="polite">
            <div className="status-group">
              <span className="status-item">
                <strong>{stats.words}</strong> {stats.words === 1 ? "word" : "words"}
              </span>
              <span className="status-dot" aria-hidden="true">
                ·
              </span>
              <span className="status-item">
                <strong>{stats.characters}</strong>{" "}
                {stats.characters === 1 ? "character" : "characters"}
              </span>
              <span className="status-dot" aria-hidden="true">
                ·
              </span>
              <span className="status-item">
                <strong>{stats.readTime}</strong> read
              </span>
            </div>

            <span className="history-hint">
              {canUndo || canRedo
                ? `History ${history.index + 1}/${history.entries.length}`
                : "Ctrl+Z to undo · Ctrl+F to find"}
            </span>
          </div>
        </div>

        <section className="preview-card" aria-labelledby="preview-heading">
          <div className="preview-header">
            <h2 id="preview-heading" className="preview-title">
              Preview
            </h2>
            <span className="preview-meta">
              {stats.lines} {stats.lines === 1 ? "line" : "lines"} · {stats.sentences}{" "}
              {stats.sentences === 1 ? "sentence" : "sentences"}
            </span>
          </div>
          <div
            className={`preview-body${isMono ? " preview-body--mono" : ""}`}
            id="preview-output"
          >
            {isEmpty ? (
              <span className="preview-empty">
                Nothing to preview yet. Enter text in the editor above to see a live
                formatted preview.
              </span>
            ) : (
              text
            )}
          </div>
        </section>
      </div>

      <section className="stats-section" aria-labelledby="summary-heading">
        <h2 id="summary-heading" className="sr-only">
          Text Summary
        </h2>
        <div className="stats-strip">
          <div className="stat-item">
            <div className="stat-label">Words</div>
            <div className="stat-value" id="stat-words">
              {stats.words}
            </div>
          </div>
          <div className="stat-item">
            <div className="stat-label">Characters</div>
            <div className="stat-value" id="stat-chars">
              {stats.characters}
            </div>
          </div>
          <div className="stat-item">
            <div className="stat-label">No spaces</div>
            <div className="stat-value" id="stat-chars-no-spaces">
              {stats.charsNoSpaces}
            </div>
          </div>
          <div className="stat-item">
            <div className="stat-label">Sentences</div>
            <div className="stat-value" id="stat-sentences">
              {stats.sentences}
            </div>
          </div>
          <div className="stat-item">
            <div className="stat-label">Paragraphs</div>
            <div className="stat-value" id="stat-paragraphs">
              {stats.paragraphs}
            </div>
          </div>
          <div className="stat-item">
            <div className="stat-label">Reading time</div>
            <div className="stat-value" id="stat-read-time">
              {stats.readTime}
            </div>
          </div>
          <div className="stat-item">
            <div className="stat-label">Speaking time</div>
            <div className="stat-value" id="stat-speak-time">
              {stats.speakTime}
            </div>
          </div>
        </div>
      </section>
    </section>
  );
}

TextForm.propTypes = {
  title: PropTypes.string,
  subtitle: PropTypes.string,
  mode: PropTypes.oneOf(["light", "dark"]),
  showAlert: PropTypes.func.isRequired,
  splitView: PropTypes.bool,
  onToggleSplitView: PropTypes.func,
};
