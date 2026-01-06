const SERVER_URL = "http://localhost:8080";
const token = localStorage.getItem("token");


function login() {
    const email = document.getElementById("email").value;
    const password = document.getElementById("password").value;

    fetch(`${SERVER_URL}/auth/login`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email, password })
    })
    .then(async response => {
        const data = await response.json();
        if (!response.ok) {
            throw new Error(data.message || "Login failed");
        }
        return data;
    })
    .then(data => {
        localStorage.setItem("token", data.token);
        window.location.href = "todos.html";
    })
    .catch(error => alert(error.message));
}


function register() {
    const email = document.getElementById("email").value;
    const password = document.getElementById("password").value;

    fetch(`${SERVER_URL}/auth/register`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email, password })
    })
    .then(async response => {
        if (!response.ok) {
            const data = await response.json();
            throw new Error(data.message || "Registration failed");
        }
        alert("Registration successful! Please login.");
        window.location.href = "login.html";
    })
    .catch(error => alert(error.message));
}


function createTodoCard(todo) {
    const card = document.createElement("div");
    card.className = "todo-card";

    const checkbox = document.createElement("input");
    checkbox.type = "checkbox";
    checkbox.checked = todo.isCompleted;

    checkbox.addEventListener("change", () => {
        updateTodoStatus({ ...todo, isCompleted: checkbox.checked });
    });

    const span = document.createElement("span");
    span.textContent = todo.title;

    if (todo.isCompleted) {
        span.style.textDecoration = "line-through";
        span.style.color = "#aaa";
    }

    const deleteButton = document.createElement("button");
    deleteButton.textContent = "X";
    deleteButton.onclick = () => deleteTodo(todo.id);

    card.appendChild(checkbox);
    card.appendChild(span);
    card.appendChild(deleteButton);

    return card;
}


function loadTodos() {
    if (!token) {
        alert("Please login first");
        window.location.href = "login.html";
        return;
    }

    fetch(`${SERVER_URL}/api/todo/all`, {
        headers: { Authorization: `Bearer ${token}` }
    })
    .then(async response => {
        if (!response.ok) {
            const data = await response.json();
            throw new Error(data.message || "Failed to load todos");
        }
        return response.json();
    })
    .then(todos => {
        const todoList = document.getElementById("todo-list");
        todoList.innerHTML = "";

        if (!todos || todos.length === 0) {
            todoList.innerHTML = `<p style="color:red">No Todos yet. Add one below!</p>`;
            return;
        }

        todos.forEach(todo => {
            todoList.appendChild(createTodoCard(todo));
        });
    })
    .catch(error => {
        alert(error.message);
        document.getElementById("todo-list").innerHTML =
            `<p style="color:red">Failed to load todos</p>`;
    });
}


function addTodo() {
    const input = document.getElementById("new-todo");
    const title = input.value.trim();

    if (!title) return;

    fetch(`${SERVER_URL}/api/todo/write`, {
        method: "POST",
        headers: {
            "Content-Type": "application/json",
            Authorization: `Bearer ${token}`
        },
        body: JSON.stringify({ title, isCompleted: false })
    })
    .then(async response => {
        const data = await response.json();
        if (!response.ok) {
            throw new Error(data.message || "Failed to add todo");
        }
        return data;
    })
    .then((newTodo) => {
        input.value = "";
        loadTodos();
    })
    .catch(error => alert(error.message));
}


function updateTodoStatus(todo) {
    fetch(`${SERVER_URL}/api/todo/update`, {
        method: "PUT",
        headers: {
            "Content-Type": "application/json",
            Authorization: `Bearer ${token}`
        },
        body: JSON.stringify(todo)
    })
    .then(async response => {
        const data = await response.json();
        if (!response.ok) {
            throw new Error(data.message || "Failed to update todo");
        }
        return data;
    })
    .then(() => loadTodos())
    .catch(error => alert(error.message));
}


function deleteTodo(id) {
    fetch(`${SERVER_URL}/api/todo/${id}`, {
        method: "DELETE",
        headers: { Authorization: `Bearer ${token}` }
    })
    .then(response => {
        if (!response.ok) {
            throw new Error("Failed to delete todo");
        }
    })
    .then(() => loadTodos())
    .catch(error => alert(error.message));
}


document.addEventListener("DOMContentLoaded", () => {
    if (document.getElementById("todo-list")) {
        loadTodos();
    }
});
