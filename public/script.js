
const todoForm = document.getElementById("todoForm");
const todoInput = document.getElementById("todoInput");
const todoList = document.getElementById("todoList");

const API_URL = "/api/todos";

// FORMATTA LE DATE
function formatDate(date) {
  if (!date) return "";

  // Le date SQLite sono salvate in UTC
  const parsedDate = new Date(date.replace(" ", "T") + "Z");

  if (isNaN(parsedDate.getTime())) {
    return date;
  }

  return parsedDate.toLocaleString("it-IT", {
    day: "2-digit",
    month: "2-digit",
    year: "numeric",
    hour: "2-digit",
    minute: "2-digit"
  });
}

// CARICA I TASK
async function fetchTodos() {
  try {
    const response = await fetch(API_URL);

    if (!response.ok) {
      throw new Error("Errore nel caricamento");
    }

    const todos = await response.json();

    todoList.innerHTML = "";

    todos.forEach(renderTodo);

  } catch (error) {
    console.error("Fetch error:", error);
  }
}

// MOSTRA UN TASK
function renderTodo(todo) {
  const li = document.createElement("li");
  li.className = "todo-item";
  li.dataset.id = todo.id;

  // TESTO DEL TASK
  const input = document.createElement("input");
  input.type = "text";
  input.value = todo.title;
  input.disabled = true;

  if (todo.completed) {
    input.classList.add("completed");
  }

  // CHECKBOX
  const checkbox = document.createElement("input");
  checkbox.type = "checkbox";
  checkbox.checked = Boolean(todo.completed);

  // DATA CREAZIONE
  const createdDate = document.createElement("span");
  createdDate.textContent = "Creato: " + formatDate(todo.created_at);

  // DATA MODIFICA
  const updatedDate = document.createElement("span");

  if (todo.updated_at) {
    updatedDate.textContent =
      "Modificato: " + formatDate(todo.updated_at);
  }

  // BOTTONE MODIFICA
  const editButton = document.createElement("button");
  editButton.type = "button";
  editButton.textContent = "Edit";

  // BOTTONE ELIMINA
  const deleteButton = document.createElement("button");
  deleteButton.type = "button";
  deleteButton.textContent = "Delete";

  // COMPLETA TASK
  checkbox.addEventListener("change", async () => {
    const previousState = !checkbox.checked;

    try {
      const response = await fetch(`${API_URL}/${todo.id}`, {
        method: "PUT",
        headers: {
          "Content-Type": "application/json"
        },
        body: JSON.stringify({
          title: input.value,
          completed: checkbox.checked ? 1 : 0
        })
      });

      if (!response.ok) {
        throw new Error("Errore aggiornamento");
      }

      await fetchTodos();

    } catch (error) {
      console.error(error);
      checkbox.checked = previousState;
      alert("Impossibile aggiornare il task.");
    }
  });

  // MODIFICA TASK
  editButton.addEventListener("click", async () => {
    if (input.disabled) {
      input.disabled = false;
      input.focus();
      editButton.textContent = "Save";
      return;
    }

    const newTitle = input.value.trim();

    if (!newTitle) {
      alert("Inserisci un titolo valido.");
      input.focus();
      return;
    }

    try {
      const response = await fetch(`${API_URL}/${todo.id}`, {
        method: "PUT",
        headers: {
          "Content-Type": "application/json"
        },
        body: JSON.stringify({
          title: newTitle,
          completed: checkbox.checked ? 1 : 0
        })
      });

      if (!response.ok) {
        throw new Error("Errore modifica");
      }

      await fetchTodos();

    } catch (error) {
      console.error(error);
      alert("Impossibile modificare il task.");
    }
  });

  // ELIMINA TASK
  deleteButton.addEventListener("click", async () => {
    if (!confirm("Vuoi eliminare questo task?")) {
      return;
    }

    try {
      const response = await fetch(`${API_URL}/${todo.id}`, {
        method: "DELETE"
      });

      if (!response.ok) {
        throw new Error("Errore eliminazione");
      }

      await fetchTodos();

    } catch (error) {
      console.error(error);
      alert("Impossibile eliminare il task.");
    }
  });

  // ORDINE ELEMENTI
  li.appendChild(input);
  li.appendChild(checkbox);
  li.appendChild(createdDate);

  if (todo.updated_at) {
    li.appendChild(updatedDate);
  }

  li.appendChild(editButton);
  li.appendChild(deleteButton);

  todoList.appendChild(li);
}

// AGGIUNGI TASK
async function addTodo(title) {
  try {
    const response = await fetch(API_URL, {
      method: "POST",
      headers: {
        "Content-Type": "application/json"
      },
      body: JSON.stringify({ title })
    });

    if (!response.ok) {
      throw new Error("Errore nel salvataggio");
    }

    await fetchTodos();

  } catch (error) {
    console.error("Add error:", error);
    alert("Impossibile salvare il task.");
  }
}

// INVIO FORM
todoForm.addEventListener("submit", async (event) => {
  event.preventDefault();

  const title = todoInput.value.trim();

  if (!title) return;

  await addTodo(title);

  todoInput.value = "";
  todoInput.focus();
});

// AVVIO
fetchTodos();
