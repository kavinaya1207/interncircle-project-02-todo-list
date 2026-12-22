# TaskLedger — Interactive To-Do List with LocalStorage

**InternCircle Full Stack Web Development Internship — Project 02**

TaskLedger is a clean, responsive, beginner-friendly To-Do List web application built with **HTML5**, **CSS3**, and **Vanilla JavaScript**. It manages tasks in a single state array, updates the DOM dynamically using event delegation, and persists all tasks automatically in the browser's `localStorage`.

---

## Features

- **Add Tasks**: Add tasks using the **Add Task** button or by pressing **Enter**. Empty or whitespace-only submissions are rejected with inline feedback.
- **Complete & Undo Tasks**: Toggle task completion with a custom accessible checkbox; completed tasks receive visual strikethrough styling and can be unchecked at any time.
- **Delete Tasks**: Remove individual tasks immediately with a dedicated delete button.
- **Task Filters**: Switch seamlessly between **All**, **Active**, and **Done** views.
- **Live Task Counters**: Real-time **Total**, **Remaining**, and **Completed** counters update automatically on every change.
- **Clear Completed**: Remove all completed tasks in one click while keeping active tasks intact.
- **LocalStorage Persistence**: Automatically saves and restores tasks across page refreshes, with `try/catch` error handling and validation for corrupted storage data.
- **XSS-Safe Rendering**: User-entered task text is rendered strictly via `textContent` rather than `innerHTML`.
- **Responsive Design**: Clean layout tested across mobile (`360px`, `375px`, `390px`), tablet (`768px`), laptop (`1024px`), and desktop (`1440px`) viewports.

---

## Technologies Used

- **HTML5** — Semantic structure and accessible form/list controls
- **CSS3** — CSS custom properties, Flexbox, Grid, and responsive media queries
- **Vanilla JavaScript (ES6+)** — DOM manipulation, event delegation, state management, and `localStorage`

---

## Folder Structure

```text
interncircle-project-02-todo-list/
├── index.html
├── style.css
├── app.js
└── README.md
```

---

## How to Run the Project

1. Download or clone the repository.
2. Open `index.html` directly in any modern web browser, **or** serve the folder with a local static server (e.g., VS Code Live Server or `npx serve`).

---

## How LocalStorage Saves and Loads Tasks

All tasks are stored in a single JavaScript array (`tasks`), where each item has the shape:

```js
{
  id: 1,
  text: "Example task",
  done: false
}
```

- **Saving (`save()`)**: Whenever a task is added, toggled, deleted, or cleared, `JSON.stringify(tasks)` converts the array into a JSON string and stores it under the key `interncircle_todo_tasks_v1` via `localStorage.setItem()`.
- **Loading (`load()`)**: When the page opens, `localStorage.getItem()` retrieves the stored string and `JSON.parse()` converts it back into a JavaScript array. Both operations are wrapped in `try/catch` blocks, and loaded items are validated to ensure corrupted or unexpected storage data never crashes the app.

---

## Testing Details

Verified scenarios:
- Adding tasks via button click and `Enter` key
- Rejecting empty / whitespace-only input
- Completing and undoing tasks
- Deleting individual tasks
- Filtering by **All**, **Active**, and **Done**
- Clearing completed tasks while preserving active tasks
- Persisting tasks across browser refresh
- Updating Total, Remaining, and Completed counters
- Recovering safely from corrupted `localStorage` data
- Confirming an empty initial state for first-time visitors (clean storage)
- Checking browser console for zero runtime errors
- Verifying responsive layout at `360px`, `375px`, `390px`, `768px`, `1024px`, and `1440px`

---

## Submission Links

- **GitHub Repository**: https://github.com/kavinaya1207/interncircle-project-02-todo-list
- **Live Demo (GitHub Pages)**: https://kavinaya1207.github.io/interncircle-project-02-todo-list/
