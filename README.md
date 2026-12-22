# TextUtils — Text Editor

A fast, distraction-free React text editor and utility for writing, cleaning, transforming, and inspecting text directly in your browser. All text processing runs locally on the client—nothing is uploaded to a server.

## Screenshots

### Light Mode (Editor)
![TextUtils Editor — Light Mode](./docs/screenshots/editor-light.png)

### Dark Mode (Split View)
![TextUtils Editor — Dark Mode Split View](./docs/screenshots/editor-dark-split.png)

### About Page
![TextUtils About Page — Dark Mode](./docs/screenshots/about-dark.png)

## Features

- **Case transformations**: Convert text between `UPPERCASE`, `lowercase`, `Title Case`, and `Sentence case` in one click.
- **Whitespace cleanup**: `Trim Spaces` collapses extra horizontal spaces and redundant blank lines while preserving paragraph structure.
- **Find & Replace**: Collapsible bar with live match count, optional case-sensitive (`Aa`) matching, safe handling of regex-special characters, and `Replace All`.
- **Real Undo / Redo history**: Coalesced history stack (up to 100 entries) with button controls and keyboard shortcuts.
- **Live preview & Split view**: Real-time formatted preview below the editor, or side-by-side with equal-height panes on desktop.
- **Accurate text statistics**: Live counts for words, characters, characters without spaces, sentences, paragraphs, lines, reading time, and speaking time (handles extra whitespace cleanly and reports `0` when empty).
- **Light & Dark themes**: Warm-paper light theme and charcoal-slate dark theme with `localStorage` persistence and `prefers-color-scheme` fallback.
- **Monospace toggle**: Switch both the editor and preview pane between `Inter` and `JetBrains Mono`.
- **Copy, Download & Clear**: Safe clipboard copy with fallback, one-click `.txt` export (`textutils-document.txt`), clear button, and disabled states when the editor is empty.
- **Non-shifting toast notifications**: Floating status alerts with dismiss controls and accessible `role="status"` announcements.
- **Responsive layout**: Collapsible mobile navigation drawer, keyboard-accessible focus rings, and an `/about` page with an expandable FAQ and shortcuts reference.

## Keyboard Shortcuts

| Action | Shortcut |
| --- | --- |
| Undo last change | `Ctrl / Cmd` + `Z` |
| Redo change | `Ctrl / Cmd` + `Shift` + `Z` |
| Redo (alternate) | `Ctrl` + `Y` |
| Open Find & Replace | `Ctrl / Cmd` + `F` |

## Demo

Check out the live demo: [Text-editor Website](https://texteditor-by-somnath.netlify.app/)

## Installation

1. Clone the repository:
   ```bash
   git clone https://github.com/SomnathKar000/Text-editor.git
   ```
2. Navigate to the project directory:
   ```bash
   cd Text-editor
   ```
3. Install dependencies:
   ```bash
   npm install
   ```

## Scripts

- `npm start` — Start the development server at `http://localhost:3000`
- `npm test` — Run the React Testing Library test suite (`CI=true npm test -- --watchAll=false` for a single run)
- `npm run build` — Create an optimized production bundle in `build/`

## Project Structure

```text
src/
├── App.js               # Routing, theme persistence, toast state, and app shell
├── App.css              # Layout, component, and responsive styles
├── index.css            # Light/dark CSS design tokens and base resets
├── App.test.js          # Component and interaction tests
└── components/
    ├── Navbar.js        # Sticky top navigation, theme toggle, and mobile drawer
    ├── TextForm.js      # Editor, toolbar, undo/redo, find & replace, preview, stats
    ├── About.js         # About page with FAQ accordion and keyboard shortcuts
    ├── Alert.js         # Floating accessible toast notifications
    └── Icons.js         # Lightweight inline SVG icons
```

## Contributing

Contributions are welcome! If you have ideas or suggestions to improve this project, feel free to open an issue or submit a pull request.

## Contact

For more information or questions, feel free to reach out:

- Email: somnathkar2023@gmail.com
- LinkedIn: [Somnath Kar](https://www.linkedin.com/in/somnath-kar-aa73aa1a3)
- GitHub: [SomnathKar000](https://github.com/SomnathKar000)
