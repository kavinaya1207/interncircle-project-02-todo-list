/* ==========================================================================
   TaskLedger — InternCircle Project 02
   Vanilla JavaScript To-Do List with LocalStorage Persistence
   ========================================================================== */

(function () {
  "use strict";

  const STORAGE_KEY = "interncircle_todo_tasks_v1";

  // Application state: single source of truth
  let tasks = [];
  let currentFilter = "all"; // "all" | "active" | "done"

  // DOM references
  const taskForm = document.getElementById("task-form");
  const taskInput = document.getElementById("task-input");
  const formFeedback = document.getElementById("form-feedback");
  const taskList = document.getElementById("task-list");
  const emptyState = document.getElementById("empty-state");
  const emptyMessage = document.getElementById("empty-message");
  const filterButtons = document.querySelectorAll(".filter-btn");
  const clearCompletedBtn = document.getElementById("clear-completed-btn");

  const totalCountEl = document.getElementById("total-count");
  const remainingCountEl = document.getElementById("remaining-count");
  const completedCountEl = document.getElementById("completed-count");

  /**
   * Generate a unique numeric ID for each task.
   * Uses timestamp combined with a small counter fallback to avoid collisions.
   */
  function generateId() {
    const base = Date.now();
    const exists = tasks.some((task) => task.id === base);
    if (!exists) {
      return base;
    }
    const maxId = tasks.reduce((max, task) => Math.max(max, Number(task.id) || 0), base);
    return maxId + 1;
  }

  /**
   * Save the tasks array to LocalStorage using JSON.stringify().
   */
  function save() {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(tasks));
    } catch (error) {
      console.error("Failed to save tasks to LocalStorage:", error);
    }
  }

  /**
   * Load tasks from LocalStorage using JSON.parse() with safe validation.
   * Falls back to an empty array if storage is missing or corrupted.
   */
  function load() {
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      if (!raw) {
        tasks = [];
        return;
      }

      const parsed = JSON.parse(raw);
      if (!Array.isArray(parsed)) {
        throw new Error("Stored tasks data is not an array.");
      }

      // Keep only valid task objects matching { id, text, done }
      tasks = parsed
        .filter(
          (item) =>
            item &&
            typeof item === "object" &&
            typeof item.text === "string" &&
            item.text.trim().length > 0
        )
        .map((item, index) => ({
          id: typeof item.id === "number" ? item.id : Date.now() + index,
          text: item.text.trim(),
          done: Boolean(item.done),
        }));
    } catch (error) {
      console.warn("Corrupted LocalStorage data detected. Resetting task list.", error);
      tasks = [];
      try {
        localStorage.removeItem(STORAGE_KEY);
      } catch (removeError) {
        console.error("Unable to clear corrupted LocalStorage entry:", removeError);
      }
    }
  }

  /**
   * Return the subset of tasks matching the active filter.
   */
  function getFilteredTasks() {
    if (currentFilter === "active") {
      return tasks.filter((task) => !task.done);
    }
    if (currentFilter === "done") {
      return tasks.filter((task) => task.done);
    }
    return tasks;
  }

  /**
   * Update Total, Remaining, and Completed counters and Clear button state.
   */
  function updateCounters() {
    const total = tasks.length;
    const completed = tasks.filter((task) => task.done).length;
    const remaining = total - completed;

    totalCountEl.textContent = String(total);
    remainingCountEl.textContent = String(remaining);
    completedCountEl.textContent = String(completed);

    clearCompletedBtn.disabled = completed === 0;
  }

  /**
   * Create a single task <li> element safely using textContent for user text.
   */
  function createTaskElement(task) {
    const li = document.createElement("li");
    li.className = task.done ? "task-item is-completed" : "task-item";
    li.dataset.id = String(task.id);

    const label = document.createElement("label");
    label.className = "task-label";

    const checkbox = document.createElement("input");
    checkbox.type = "checkbox";
    checkbox.className = "task-checkbox";
    checkbox.checked = task.done;
    checkbox.setAttribute(
      "aria-label",
      task.done ? `Mark "${task.text}" as active` : `Mark "${task.text}" as completed`
    );

    const textSpan = document.createElement("span");
    textSpan.className = "task-text";
    textSpan.textContent = task.text; // Safe against XSS

    label.appendChild(checkbox);
    label.appendChild(textSpan);

    const deleteBtn = document.createElement("button");
    deleteBtn.type = "button";
    deleteBtn.className = "delete-btn";
    deleteBtn.setAttribute("aria-label", `Delete task: ${task.text}`);
    deleteBtn.title = "Delete task";

    // Static SVG icon (no user data)
    deleteBtn.innerHTML =
      '<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">' +
      '<polyline points="3 6 5 6 21 6"></polyline>' +
      '<path d="M19 6l-1 14a2 2 0 0 1-2 2H8a2 2 0 0 1-2-2L5 6"></path>' +
      '<path d="M10 11v6"></path>' +
      '<path d="M14 11v6"></path>' +
      '<path d="M9 6V4a1 1 0 0 1 1-1h4a1 1 0 0 1 1 1v2"></path>' +
      "</svg>";

    li.appendChild(label);
    li.appendChild(deleteBtn);

    return li;
  }

  /**
   * Rebuild the task list DOM from the tasks array and update counters/empty state.
   */
  function render() {
    taskList.innerHTML = "";

    const visibleTasks = getFilteredTasks();

    if (visibleTasks.length === 0) {
      emptyState.hidden = false;
      if (currentFilter === "active") {
        emptyMessage.textContent =
          tasks.length === 0
            ? "No tasks yet. Add your first task above!"
            : "All tasks are completed. Great job!";
      } else if (currentFilter === "done") {
        emptyMessage.textContent = "No completed tasks yet.";
      } else {
        emptyMessage.textContent = "No tasks yet. Add your first task above!";
      }
    } else {
      emptyState.hidden = true;
      const fragment = document.createDocumentFragment();
      visibleTasks.forEach((task) => {
        fragment.appendChild(createTaskElement(task));
      });
      taskList.appendChild(fragment);
    }

    updateCounters();
  }

  /**
   * Add a new task if non-empty.
   */
  function addTask(rawText) {
    const trimmedText = rawText.trim();
    if (!trimmedText) {
      formFeedback.textContent = "Please enter a task before adding.";
      taskInput.focus();
      return;
    }

    formFeedback.textContent = "";

    const newTask = {
      id: generateId(),
      text: trimmedText,
      done: false,
    };

    tasks.push(newTask);
    save();
    render();

    taskInput.value = "";
    taskInput.focus();
  }

  /**
   * Toggle a task's completed state by ID.
   */
  function toggleTask(taskId) {
    const target = tasks.find((task) => task.id === taskId);
    if (!target) {
      return;
    }
    target.done = !target.done;
    save();
    render();
  }

  /**
   * Delete a task by ID.
   */
  function deleteTask(taskId) {
    tasks = tasks.filter((task) => task.id !== taskId);
    save();
    render();
  }

  /**
   * Remove all completed tasks while keeping active tasks.
   */
  function clearCompleted() {
    const hasCompleted = tasks.some((task) => task.done);
    if (!hasCompleted) {
      return;
    }
    tasks = tasks.filter((task) => !task.done);
    save();
    render();
  }

  /**
   * Set active filter and update button states.
   */
  function setFilter(filterValue) {
    currentFilter = filterValue;

    filterButtons.forEach((btn) => {
      const isSelected = btn.dataset.filter === filterValue;
      btn.classList.toggle("is-active", isSelected);
      btn.setAttribute("aria-pressed", String(isSelected));
    });

    render();
  }

  // Event Listeners
  taskForm.addEventListener("submit", (event) => {
    event.preventDefault();
    addTask(taskInput.value);
  });

  taskInput.addEventListener("input", () => {
    if (formFeedback.textContent) {
      formFeedback.textContent = "";
    }
  });

  // Event delegation for task completion & deletion
  taskList.addEventListener("change", (event) => {
    const checkbox = event.target.closest(".task-checkbox");
    if (!checkbox) {
      return;
    }
    const taskItem = checkbox.closest(".task-item");
    if (!taskItem) {
      return;
    }
    const taskId = Number(taskItem.dataset.id);
    toggleTask(taskId);
  });

  taskList.addEventListener("click", (event) => {
    const deleteBtn = event.target.closest(".delete-btn");
    if (!deleteBtn) {
      return;
    }
    const taskItem = deleteBtn.closest(".task-item");
    if (!taskItem) {
      return;
    }
    const taskId = Number(taskItem.dataset.id);
    deleteTask(taskId);
  });

  filterButtons.forEach((btn) => {
    btn.addEventListener("click", () => {
      setFilter(btn.dataset.filter);
    });
  });

  clearCompletedBtn.addEventListener("click", clearCompleted);

  // Initialize app on page load
  load();
  render();
})();
