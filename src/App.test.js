import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import App from "./App";

beforeEach(() => {
  window.localStorage.clear();
  window.history.pushState({}, "", "/");
  window.scrollTo = jest.fn();
  document.documentElement.removeAttribute("data-theme");
});

test("renders TextUtils editor with empty state and zero stats", () => {
  render(<App />);
  expect(screen.getByRole("heading", { name: /text editor/i })).toBeInTheDocument();
  expect(screen.getByPlaceholderText(/start typing or paste/i)).toBeInTheDocument();
  expect(screen.getByText(/nothing to preview yet/i)).toBeInTheDocument();
  expect(document.getElementById("stat-words")).toHaveTextContent("0");
  expect(document.getElementById("stat-chars")).toHaveTextContent("0");
  expect(document.getElementById("stat-read-time")).toHaveTextContent("0 min");
  expect(screen.getByRole("button", { name: "UPPERCASE" })).toBeDisabled();
  expect(screen.getByRole("button", { name: "Clear" })).toBeDisabled();
});

test("accurately counts words and ignores extra whitespace", () => {
  render(<App />);
  const editor = screen.getByLabelText(/text editor input/i);

  userEvent.type(editor, "   hello    world!   second sentence.  ");

  expect(document.getElementById("stat-words")).toHaveTextContent("4");
  expect(document.getElementById("stat-sentences")).toHaveTextContent("2");
  expect(document.getElementById("stat-read-time")).toHaveTextContent("< 1 min");
});

test("transforms case, trims spaces, and supports undo/redo", () => {
  render(<App />);
  const editor = screen.getByLabelText(/text editor input/i);

  userEvent.type(editor, "hello    world.  new sentence!");

  userEvent.click(screen.getByRole("button", { name: "Trim Spaces" }));
  expect(editor).toHaveValue("hello world. new sentence!");

  userEvent.click(screen.getByRole("button", { name: "UPPERCASE" }));
  expect(editor).toHaveValue("HELLO WORLD. NEW SENTENCE!");

  userEvent.click(screen.getByRole("button", { name: "Title Case" }));
  expect(editor).toHaveValue("Hello World. New Sentence!");

  userEvent.click(screen.getByRole("button", { name: "Sentence case" }));
  expect(editor).toHaveValue("Hello world. New sentence!");

  userEvent.click(screen.getByRole("button", { name: "lowercase" }));
  expect(editor).toHaveValue("hello world. new sentence!");

  // Undo reverts lowercase -> sentence case
  userEvent.click(screen.getByRole("button", { name: "Undo" }));
  expect(editor).toHaveValue("Hello world. New sentence!");

  // Redo restores lowercase
  userEvent.click(screen.getByRole("button", { name: "Redo" }));
  expect(editor).toHaveValue("hello world. new sentence!");

  userEvent.click(screen.getByRole("button", { name: "Clear" }));
  expect(editor).toHaveValue("");
});

test("supports find and replace with regex-special characters and case sensitivity", () => {
  render(<App />);
  const editor = screen.getByLabelText(/text editor input/i);

  userEvent.type(editor, "Foo and foo cost $5.00");
  userEvent.click(screen.getByRole("button", { name: /find/i }));

  const findInput = screen.getByLabelText("Find text");
  const replaceInput = screen.getByLabelText("Replace with");

  userEvent.type(findInput, "foo");
  expect(document.getElementById("find-match-count")).toHaveTextContent("2 matches");

  userEvent.click(screen.getByRole("button", { name: "Match case" }));
  expect(document.getElementById("find-match-count")).toHaveTextContent("1 match");

  userEvent.type(replaceInput, "bar");
  userEvent.click(screen.getByRole("button", { name: "Replace All" }));
  expect(editor).toHaveValue("Foo and bar cost $5.00");

  // Escapes regex-special characters properly
  userEvent.clear(findInput);
  userEvent.clear(replaceInput);
  userEvent.type(findInput, "$5.00");
  expect(document.getElementById("find-match-count")).toHaveTextContent("1 match");
  userEvent.type(replaceInput, "$9.99");
  userEvent.click(screen.getByRole("button", { name: "Replace All" }));
  expect(editor).toHaveValue("Foo and bar cost $9.99");
});

test("toggles dark mode theme and persists to localStorage", () => {
  render(<App />);

  const toggle = screen.getByRole("button", { name: /switch to dark mode/i });
  userEvent.click(toggle);

  expect(document.documentElement.getAttribute("data-theme")).toBe("dark");
  expect(window.localStorage.getItem("textutils-theme")).toBe("dark");
  expect(screen.getByRole("status")).toHaveTextContent(/dark mode enabled/i);
});

test("navigates to About page and toggles accordion items", () => {
  render(<App />);

  userEvent.click(screen.getByRole("link", { name: "About" }));
  expect(screen.getByRole("heading", { name: /about textutils/i })).toBeInTheDocument();

  const privacyTrigger = screen.getByRole("button", {
    name: /private, client-side, and free to use/i,
  });
  expect(privacyTrigger).toHaveAttribute("aria-expanded", "false");
  userEvent.click(privacyTrigger);
  expect(privacyTrigger).toHaveAttribute("aria-expanded", "true");
  expect(screen.getByText(/never uploaded to a server/i)).toBeInTheDocument();
});
