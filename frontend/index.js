const socket = io.connect("http://localhost:3000/socketTodo");

const todoItemInput = document.getElementById("newItem");
const addTodo = document.getElementById("addTodo");
const todoList = document.getElementById("todoList");

addTodo.onclick = addItem;

// Add new item
function addItem() {
  console.log("➕ Adding item");
  const input = todoItemInput.value;
  if (input) {
    socket.emit("newItem", input);
    todoItemInput.value = "";
  }
}

// Update existing item
function updateItem(item) {
  const newValue = prompt("Update todo", item.value);
  if (newValue) {
    socket.emit("updateItem", { id: item.id, value: newValue });
  }
}

// Delete existing item
function deleteItem(id) {
  socket.emit("deleteItem", id);
}

// Listen for updates
socket.on("update", (todoItems) => {
  todoList.innerHTML = "";
  todoItems.forEach((item) => {
    const li = document.createElement("li");
    li.innerText = item.value;

    // Edit button
    const editButton = document.createElement("button");
    editButton.innerHTML = "✏️";
    editButton.onclick = () => updateItem(item);
    li.appendChild(editButton);

    // Delete button
    const deleteButton = document.createElement("button");
    deleteButton.innerHTML = "🗑️";
    deleteButton.onclick = () => deleteItem(item.id);
    li.appendChild(deleteButton);

    todoList.appendChild(li);
  });
});
