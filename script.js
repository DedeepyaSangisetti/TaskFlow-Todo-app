const taskInput = document.getElementById("taskInput");
const dueDate = document.getElementById("dueDate");
const priority = document.getElementById("priority");
const addTaskBtn = document.getElementById("addTaskBtn");
const taskList = document.getElementById("taskList");

const searchInput = document.getElementById("searchInput");

const totalTasks = document.getElementById("totalTasks");
const completedTasks = document.getElementById("completedTasks");
const pendingTasks = document.getElementById("pendingTasks");

const progressFill = document.getElementById("progressFill");
const progressText = document.getElementById("progressText");

const taskCounter = document.getElementById("taskCounter");
const clearCompleted = document.getElementById("clearCompleted");

const themeToggle = document.getElementById("themeToggle");

let tasks = JSON.parse(localStorage.getItem("taskflow_tasks")) || [];
let currentFilter = "all";

const savedTheme = localStorage.getItem("taskflow_theme");

if (savedTheme === "dark") {
    document.body.classList.add("dark");
    themeToggle.textContent = "☀️";
}

function saveTasks() {
    localStorage.setItem(
        "taskflow_tasks",
        JSON.stringify(tasks)
    );
}

function updateStats() {

    const total = tasks.length;

    const completed = tasks.filter(task => task.completed).length;

    const pending = total - completed;

    totalTasks.textContent = total;
    completedTasks.textContent = completed;
    pendingTasks.textContent = pending;

    taskCounter.textContent =
        `${total} Task${total !== 1 ? "s" : ""}`;

    const progress =
        total === 0
            ? 0
            : Math.round((completed / total) * 100);

    progressFill.style.width = `${progress}%`;

    progressText.textContent = `${progress}%`;
}

function renderTasks() {

    taskList.innerHTML = "";

    const keyword =
        searchInput.value.trim().toLowerCase();

    let filteredTasks = tasks.filter(task => {

        const matchesSearch =
            task.text.toLowerCase().includes(keyword);

        let matchesFilter = true;

        if (currentFilter === "active") {
            matchesFilter = !task.completed;
        }

        if (currentFilter === "completed") {
            matchesFilter = task.completed;
        }

        return matchesSearch && matchesFilter;
    });

    filteredTasks.forEach(task => {

        const li = document.createElement("li");

        li.className =
            task.completed
                ? "task-item completed"
                : "task-item";

        li.innerHTML = `
            <div class="task-left">

                <input
                    type="checkbox"
                    class="task-checkbox"
                    ${task.completed ? "checked" : ""}
                >

                <div class="task-content">

                    <h4>${task.text}</h4>

                    <p>
                        Due:
                        ${task.dueDate || "No Date"}
                    </p>

                    <span class="priority ${task.priority.toLowerCase()}">
                        ${task.priority}
                    </span>

                </div>

            </div>

            <div class="task-actions">

                <button class="edit-btn">
                    Edit
                </button>

                <button class="delete-btn">
                    Delete
                </button>

            </div>
        `;

        const checkbox =
            li.querySelector(".task-checkbox");

        checkbox.addEventListener("change", () => {

            task.completed = !task.completed;

            saveTasks();
            renderTasks();
        });

        const editBtn =
            li.querySelector(".edit-btn");

        editBtn.addEventListener("click", () => {

            const updatedText = prompt(
                "Edit your task",
                task.text
            );

            if (
                updatedText &&
                updatedText.trim() !== ""
            ) {
                task.text = updatedText.trim();

                saveTasks();
                renderTasks();
            }
        });

        const deleteBtn =
            li.querySelector(".delete-btn");

        deleteBtn.addEventListener("click", () => {

            const confirmDelete =
                confirm(
                    "Delete this task?"
                );

            if (!confirmDelete) return;

            tasks = tasks.filter(
                item => item.id !== task.id
            );

            saveTasks();
            renderTasks();
        });

        taskList.appendChild(li);
    });

    updateStats();
}

function addTask() {

    const text =
        taskInput.value.trim();

    if (!text) {
        alert("Please enter a task");
        return;
    }

    tasks.unshift({
        id: Date.now(),
        text: text,
        dueDate: dueDate.value,
        priority: priority.value,
        completed: false
    });

    taskInput.value = "";
    dueDate.value = "";

    saveTasks();
    renderTasks();
}

addTaskBtn.addEventListener(
    "click",
    addTask
);

taskInput.addEventListener(
    "keypress",
    event => {

        if (event.key === "Enter") {
            addTask();
        }
    }
);

searchInput.addEventListener(
    "input",
    renderTasks
);

document
    .querySelectorAll(".filter-btn")
    .forEach(button => {

        button.addEventListener(
            "click",
            () => {

                document
                    .querySelector(".filter-btn.active")
                    .classList.remove("active");

                button.classList.add("active");

                currentFilter =
                    button.dataset.filter;

                renderTasks();
            }
        );
    });

clearCompleted.addEventListener(
    "click",
    () => {

        tasks =
            tasks.filter(
                task => !task.completed
            );

        saveTasks();
        renderTasks();
    }
);

themeToggle.addEventListener(
    "click",
    () => {

        document.body.classList.toggle("dark");

        const darkMode =
            document.body.classList.contains("dark");

        localStorage.setItem(
            "taskflow_theme",
            darkMode ? "dark" : "light"
        );

        themeToggle.textContent =
            darkMode ? "☀️" : "🌙";
    }
);

renderTasks();