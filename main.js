const API_URL = "http://localhost:3000/tasks";

let tasks = [];

const taskList = document.querySelector("#task-list");
const todoForm = document.querySelector("#todo-form");
const todoInput = document.querySelector("#todo-input");

async function fetchTasks() {
    showLoading();
    // const response = await fetch(API_URL);
    // tasks = await response.json();
    // renderTasks();

    // Dùng axios
    try {
        const res = await axios.get(API_URL);
        tasks = res.data;
        renderTasks();
    } catch (error) {
        handleAxiosError(
            error,
            "⚠️ Không thể tải danh sách công việc! Vui lòng kiểm tra kết nối hoặc khởi động lại server JSON."
        );
        taskList.innerHTML =
            '<li class="error-message">Không thể tải dữ liệu 😢</li>';
    } finally {
        hideLoading();
    }
}

async function createTask(task) {
    showLoading();
    // const response = await fetch(API_URL, {
    //     method: "POST",
    //     headers: {
    //         "Content-Type": "application/json",
    //     },
    //     body: JSON.stringify(task),
    // });
    // const newTask = await response.json();
    // tasks.unshift(newTask);
    // renderTasks();

    // Dùng axios
    try {
        const res = await axios.post(API_URL, task);
        const newTask = res.data;
        tasks.unshift(newTask);
        renderTasks();
        alert("✅ Thêm công việc thành công!");
    } catch (error) {
        handleAxiosError(
            error,
            "⚠️ Không thể thêm công việc mới! Hãy kiểm tra lại kết nối hoặc server."
        );
    } finally {
        hideLoading();
    }
}

async function updateTask(id, data) {
    showLoading();
    // const response = await fetch(`${API_URL}/${id}`, {
    //     method: "PATCH",
    //     headers: {
    //         "Content-Type": "application/json",
    //     },
    //     body: JSON.stringify(data),
    // });
    // const updatedTask = await response.json();
    // const taskIndex = tasks.findIndex((task) => task.id === id);
    // tasks[taskIndex] = updatedTask;
    // renderTasks();

    // Dùng axios
    try {
        const res = await axios.patch(`${API_URL}/${id}`, data);
        const updatedTask = res.data;
        const taskIndex = tasks.findIndex((task) => task.id == id);
        tasks[taskIndex] = updatedTask;
        renderTasks();
        alert("✅ Cập nhật công việc thành công!");
    } catch (error) {
        handleAxiosError(
            error,
            "⚠️ Không thể cập nhật công việc! Hãy thử lại hoặc kiểm tra server."
        );
    } finally {
        hideLoading();
    }
}

async function deleteTask(id) {
    showLoading();
    // const response = await fetch(`${API_URL}/${id}`, {
    //     method: "DELETE",
    // });
    // await response.json();
    // // const taskIndex = tasks.findIndex((task) => task.id === id);
    // // tasks.splice(taskIndex, 1);
    // tasks = tasks.filter((task) => task.id !== id);
    // renderTasks();

    // Dùng axios
    try {
        await axios.delete(`${API_URL}/${id}`);
        tasks = tasks.filter((task) => task.id !== id);
        renderTasks();
        alert("🗑️ Xóa công việc thành công!");
    } catch (error) {
        handleAxiosError(
            error,
            "⚠️ Không thể xóa công việc! Hãy kiểm tra lại kết nối hoặc server JSON."
        );
    } finally {
        hideLoading();
    }
}

function handleAxiosError(error, message) {
    console.error(message, error);
    alert(`${message}\nChi tiết: ${error.message}`);
}

function showLoading() {
    document.getElementById("loading").classList.remove("hidden");
}

function hideLoading() {
    document.getElementById("loading").classList.add("hidden");
}

function escapeHTML(html) {
    const div = document.createElement("div");
    div.innerText = html;
    return div.innerHTML;
}

function isDuplicateTask(newTitle, excludeIndex = -1) {
    const isDuplicate = tasks.some(
        (task, index) =>
            task.title.toLowerCase() === newTitle.toLowerCase() &&
            excludeIndex !== index
    );
    return isDuplicate;
}

async function handleTaskActions(e) {
    const taskItem = e.target.closest(".task-item");
    if (!taskItem) return;

    const taskId = taskItem.dataset.id;
    const task = tasks.find((task) => task.id === taskId);

    if (e.target.closest(".edit")) {
        let newTitle = prompt("✏️ Nhập tiêu đề mới cho công việc:", task.title);

        if (newTitle === null) return;
        newTitle = newTitle.trim();

        if (!newTitle) {
            alert("⚠️ Tiêu đề công việc không được để trống!");
            return;
        }

        if (isDuplicateTask(newTitle, taskId)) {
            alert("❗ Tên công việc này đã tồn tại, hãy nhập tên khác!");
            return;
        }

        await updateTask(taskId, {
            ...task,
            title: newTitle,
        });
        return;
    }

    if (e.target.closest(".done")) {
        await updateTask(taskId, {
            ...task,
            completed: !task.completed,
        });
        return;
    }

    if (e.target.closest(".delete")) {
        if (
            confirm(`🗑️ Bạn có chắc muốn xóa công việc "${task.title}" không?`)
        ) {
            await deleteTask(taskId);
        }
    }
}

async function addTask(e) {
    e.preventDefault();
    const value = todoInput.value.trim();
    if (!value) {
        alert("⚠️ Vui lòng nhập nội dung công việc trước khi thêm!");
        todoInput.focus();
        return;
    }

    if (isDuplicateTask(value)) {
        alert("❗Tên công việc này đã tồn tại, hãy nhập tên khác!");
        return;
    }

    await createTask({
        title: value,
        completed: false,
    });

    todoInput.value = "";
}

function renderTasks() {
    if (!tasks.length) {
        taskList.innerHTML =
            '<li class="empty-message">Hiện chưa có công việc nào.</li>';
        return;
    }

    const html = tasks
        .map(
            (task) => `
    <li class="task-item ${task.completed ? "completed" : ""}" data-id="${
                task.id
            }">
        <span class="task-title">${escapeHTML(task.title)}</span> 
        <div class="task-action">
            <button class="task-btn edit">Edit</button> 
            <button class="task-btn done">${
                task.completed ? "Mark as undone" : "Mark as done"
            }</button> 
            <button class="task-btn delete">Delete</button> 
        </div>
    </li>
`
        )
        .join("");

    taskList.innerHTML = html;
}

todoForm.addEventListener("submit", addTask);

taskList.addEventListener("click", handleTaskActions);

fetchTasks();
