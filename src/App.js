import React, { useCallback, useEffect, useRef, useState } from "react";
import { BrowserRouter, Route, Routes, useLocation } from "react-router-dom";
import "./App.css";
import About from "./components/About";
import Alert from "./components/Alert";
import Navbar from "./components/Navbar";
import TextForm from "./components/TextForm";

const getInitialMode = () => {
  try {
    const saved = window.localStorage.getItem("textutils-theme");
    if (saved === "light" || saved === "dark") {
      return saved;
    }
    if (
      window.matchMedia &&
      window.matchMedia("(prefers-color-scheme: dark)").matches
    ) {
      return "dark";
    }
  } catch {
    // Fallback cleanly if storage/matchMedia is unavailable.
  }
  return "light";
};

function AppShell({ mode, handleOnChange, splitView, setSplitView, showAlert, alert, dismissAlert }) {
  const { pathname } = useLocation();

  useEffect(() => {
    window.scrollTo(0, 0);
  }, [pathname]);

  const isWide = splitView && pathname !== "/about";

  return (
    <div className="app-shell">
      <Navbar
        title="TextUtils"
        aboutText="About"
        mode={mode}
        handleOnChange={handleOnChange}
      />

      <main className={`app-main${isWide ? " app-main--wide" : ""}`}>
        <Routes>
          <Route
            path="/"
            element={
              <TextForm
                title="Text Editor"
                subtitle="Write, clean, and transform text in real time."
                mode={mode}
                showAlert={showAlert}
                splitView={splitView}
                onToggleSplitView={() => setSplitView((prev) => !prev)}
              />
            }
          />
          <Route path="/about" element={<About />} />
          <Route
            path="*"
            element={
              <TextForm
                title="Text Editor"
                subtitle="Write, clean, and transform text in real time."
                mode={mode}
                showAlert={showAlert}
                splitView={splitView}
                onToggleSplitView={() => setSplitView((prev) => !prev)}
              />
            }
          />
        </Routes>
      </main>

      <footer className="app-footer">
        <div className="footer-inner">
          <span>TextUtils — Fast, private, browser-based text tools.</span>
          <a
            className="footer-link"
            href="https://github.com/SomnathKar000/Text-editor"
            target="_blank"
            rel="noreferrer"
          >
            Source on GitHub
          </a>
        </div>
      </footer>

      <Alert alert={alert} onClose={dismissAlert} />
    </div>
  );
}

function App() {
  const [alert, setAlert] = useState(null);
  const [mode, setMode] = useState(getInitialMode);
  const [splitView, setSplitView] = useState(false);
  const timerRef = useRef(null);

  const dismissAlert = useCallback(() => {
    if (timerRef.current) {
      clearTimeout(timerRef.current);
      timerRef.current = null;
    }
    setAlert(null);
  }, []);

  const showAlert = useCallback((message, type = "info") => {
    if (timerRef.current) {
      clearTimeout(timerRef.current);
    }
    setAlert({
      msg: message,
      type: type.trim().toLowerCase(),
    });
    timerRef.current = setTimeout(() => {
      setAlert(null);
      timerRef.current = null;
    }, 2200);
  }, []);

  useEffect(() => {
    document.documentElement.setAttribute("data-theme", mode);
    const metaTheme = document.querySelector('meta[name="theme-color"]');
    if (metaTheme) {
      metaTheme.setAttribute(
        "content",
        mode === "dark" ? "#101318" : "#f6f5f2"
      );
    }
    try {
      window.localStorage.setItem("textutils-theme", mode);
    } catch {
      // Ignore storage write errors in private contexts.
    }
  }, [mode]);

  useEffect(() => {
    return () => {
      if (timerRef.current) {
        clearTimeout(timerRef.current);
      }
    };
  }, []);

  const handleOnChange = () => {
    const nextMode = mode === "light" ? "dark" : "light";
    setMode(nextMode);
    showAlert(
      `${nextMode === "dark" ? "Dark" : "Light"} mode enabled`,
      "success"
    );
  };

  return (
    <BrowserRouter>
      <AppShell
        mode={mode}
        handleOnChange={handleOnChange}
        splitView={splitView}
        setSplitView={setSplitView}
        showAlert={showAlert}
        alert={alert}
        dismissAlert={dismissAlert}
      />
    </BrowserRouter>
  );
}

export default App;
