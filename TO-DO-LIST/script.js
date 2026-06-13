const taskInput = document.getElementById("taskInput");
const category = document.getElementById("category");
const priority = document.getElementById("priority");
const taskDate = document.getElementById("taskDate");
const addTaskBtn = document.getElementById("addTask");
const taskList = document.getElementById("taskList");
const searchInput = document.getElementById("searchInput");
const filter = document.getElementById("filter");
const themeBtn = document.getElementById("themeBtn");

const totalTasks = document.getElementById("totalTasks");
const completedTasks = document.getElementById("completedTasks");
const pendingTasks = document.getElementById("pendingTasks");
const progressPercent = document.getElementById("progressPercent");
const progressFill = document.getElementById("progressFill");

const toast = document.getElementById("toast");

let tasks = JSON.parse(localStorage.getItem("tasks")) || [];

function saveTasks() {
    localStorage.setItem("tasks", JSON.stringify(tasks));
}

function showToast(message) {
    toast.innerText = message;
    toast.classList.add("show");

    setTimeout(() => {
        toast.classList.remove("show");
    }, 2500);
}

function updateStats() {
    const total = tasks.length;
    const completed = tasks.filter(task => task.completed).length;
    const pending = total - completed;

    totalTasks.textContent = total;
    completedTasks.textContent = completed;
    pendingTasks.textContent = pending;

    const progress = total === 0 ? 0 : Math.round((completed / total) * 100);

    progressPercent.textContent = `${progress}%`;
    progressFill.style.width = `${progress}%`;
}

function renderTasks() {

    taskList.innerHTML = "";

    let filteredTasks = [...tasks];

    const searchValue = searchInput.value.toLowerCase();

    filteredTasks = filteredTasks.filter(task =>
        task.text.toLowerCase().includes(searchValue)
    );

    if (filter.value === "active") {
        filteredTasks = filteredTasks.filter(task => !task.completed);
    }

    if (filter.value === "completed") {
        filteredTasks = filteredTasks.filter(task => task.completed);
    }

    filteredTasks.forEach(task => {

        const li = document.createElement("li");

        li.className = task.completed
            ? "task completed"
            : "task";

        li.dataset.id = task.id;

        li.innerHTML = `
            <div class="task-left">

                <div class="task-title">
                    ${task.text}
                </div>

                <div class="badges">

                    <span class="badge category">
                        ${task.category}
                    </span>

                    <span class="badge ${task.priority.toLowerCase()}">
                        ${task.priority}
                    </span>

                    <span class="badge">
                        📅 ${task.date || "No Date"}
                    </span>

                </div>

            </div>

            <div class="task-actions">

                <button class="complete">
                    ${task.completed ? "Undo" : "Done"}
                </button>

                <button class="edit">
                    Edit
                </button>

                <button class="delete">
                    Delete
                </button>

            </div>
        `;

        const completeBtn = li.querySelector(".complete");
        const editBtn = li.querySelector(".edit");
        const deleteBtn = li.querySelector(".delete");

        completeBtn.addEventListener("click", () => {
            task.completed = !task.completed;
            saveTasks();
            renderTasks();

            showToast(
                task.completed
                    ? "Task Completed ✅"
                    : "Task Reopened 🔄"
            );
        });

        editBtn.addEventListener("click", () => {

            const newText = prompt(
                "Edit Task",
                task.text
            );

            if (newText && newText.trim() !== "") {
                task.text = newText;
                saveTasks();
                renderTasks();
                showToast("Task Updated ✏️");
            }

        });

        deleteBtn.addEventListener("click", () => {

            tasks = tasks.filter(
                t => t.id !== task.id
            );

            saveTasks();
            renderTasks();

            showToast("Task Deleted 🗑️");

        });

        taskList.appendChild(li);

    });

    updateStats();
}

addTaskBtn.addEventListener("click", () => {

    const text = taskInput.value.trim();

    if (!text) {
        showToast("Enter a Task");
        return;
    }

    const task = {
        id: Date.now(),
        text: text,
        category: category.value,
        priority: priority.value,
        date: taskDate.value,
        completed: false
    };

    tasks.push(task);

    saveTasks();
    renderTasks();

    taskInput.value = "";
    taskDate.value = "";

    showToast("Task Added 🎉");

});

searchInput.addEventListener(
    "input",
    renderTasks
);

filter.addEventListener(
    "change",
    renderTasks
);

themeBtn.addEventListener("click", () => {

    document.body.classList.toggle("dark");

    localStorage.setItem(
        "theme",
        document.body.classList.contains("dark")
            ? "dark"
            : "light"
    );

});

if (
    localStorage.getItem("theme") === "dark"
) {
    document.body.classList.add("dark");
}

new Sortable(taskList, {
    animation: 200,
    ghostClass: "sortable-ghost"
});

renderTasks();