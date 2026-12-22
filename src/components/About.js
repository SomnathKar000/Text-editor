import React, { useState } from "react";
import { Link } from "react-router-dom";
import { ArrowLeftIcon, ChevronDownIcon } from "./Icons";

const FAQ_ITEMS = [
  {
    id: "analyze",
    title: "Analyze your text accurately",
    body: [
      "TextUtils calculates live word, character, no-space character, sentence, paragraph, and line counts as you type or paste content.",
      "Multiple spaces, tabs, and blank lines are handled properly so your word count and estimated reading or speaking time stay accurate — including returning 0 when the editor is empty.",
    ],
  },
  {
    id: "transform",
    title: "Fast formatting & cleanup tools",
    body: [
      "Switch effortlessly between UPPERCASE, lowercase, Title Case, and Sentence case with a single click.",
      "Use Trim Spaces to collapse redundant horizontal spaces and excessive blank lines without losing your intentional paragraph structure, or open Find & Replace to update every match safely with optional case matching.",
    ],
  },
  {
    id: "privacy",
    title: "Private, client-side, and free to use",
    body: [
      "Every transformation runs entirely inside your browser. Your text is never uploaded to a server or stored remotely.",
      "Only your preferred light or dark theme is saved locally in your browser so TextUtils opens the way you like it.",
    ],
  },
];

const SHORTCUTS = [
  { action: "Undo last change", keys: ["Ctrl / Cmd", "Z"] },
  { action: "Redo change", keys: ["Ctrl / Cmd", "Shift", "Z"] },
  { action: "Redo (alternate)", keys: ["Ctrl", "Y"] },
  { action: "Open Find & Replace", keys: ["Ctrl / Cmd", "F"] },
];

export default function About() {
  const [openId, setOpenId] = useState(FAQ_ITEMS[0].id);

  const toggleItem = (id) => {
    setOpenId((prev) => (prev === id ? null : id));
  };

  return (
    <section className="about-container" aria-labelledby="about-heading">
      <div className="page-header">
        <div>
          <h1 id="about-heading" className="page-title">
            About TextUtils
          </h1>
          <p className="page-subtitle">
            A lightweight, distraction-free workspace for writing, cleaning, and
            inspecting text directly in your browser.
          </p>
        </div>
      </div>

      <div className="about-section">
        <h2 className="section-heading">What it does</h2>
        <div className="accordion" id="about-accordion">
          {FAQ_ITEMS.map((item) => {
            const isOpen = openId === item.id;
            return (
              <div className="accordion-item" key={item.id}>
                <button
                  type="button"
                  id={`accordion-trigger-${item.id}`}
                  className="accordion-trigger"
                  aria-expanded={isOpen}
                  aria-controls={`accordion-panel-${item.id}`}
                  onClick={() => toggleItem(item.id)}
                >
                  <span>{item.title}</span>
                  <ChevronDownIcon
                    size={16}
                    className={`accordion-chevron${
                      isOpen ? " accordion-chevron--open" : ""
                    }`}
                  />
                </button>
                {isOpen && (
                  <div
                    id={`accordion-panel-${item.id}`}
                    role="region"
                    aria-labelledby={`accordion-trigger-${item.id}`}
                    className="accordion-panel"
                  >
                    {item.body.map((paragraph, idx) => (
                      <p key={idx}>{paragraph}</p>
                    ))}
                  </div>
                )}
              </div>
            );
          })}
        </div>
      </div>

      <div className="about-section">
        <h2 className="section-heading">Keyboard shortcuts</h2>
        <div className="shortcuts-card">
          {SHORTCUTS.map((shortcut) => (
            <div className="shortcut-row" key={shortcut.action}>
              <span>{shortcut.action}</span>
              <span className="shortcut-keys">
                {shortcut.keys.map((keyLabel) => (
                  <kbd key={keyLabel}>{keyLabel}</kbd>
                ))}
              </span>
            </div>
          ))}
        </div>
      </div>

      <div className="about-actions">
        <Link to="/" className="btn-link btn-link--primary" id="back-to-editor">
          <ArrowLeftIcon size={15} />
          <span>Back to Editor</span>
        </Link>
        <a
          href="https://github.com/SomnathKar000/Text-editor"
          target="_blank"
          rel="noreferrer"
          className="btn-link"
        >
          View on GitHub
        </a>
      </div>
    </section>
  );
}
