const express = require("express");
const http = require("http");
const { v4: uuidv4 } = require("uuid");
const socketIO = require("socket.io");
const path = require("path");

const app = express();
const server = http.createServer(app);

// Serve frontend files from the "frontend" folder
app.use(express.static(path.join(__dirname, "../frontend")));

// Serve index.html at root
app.get("/", (req, res) => {
  res.sendFile(path.join(__dirname, "../frontend/index.html"));
});

// Start the server
server.listen(3000, () => console.log("Server is running at http://localhost:3000 🚀"));

let todoList = [];

// Socket.IO setup
const io = socketIO(server);

// Namespace for todos
const todoNamespace = io.of("/socketTodo");

todoNamespace.on("connection", (socket) => {
  console.log("✅ New connection established");

  // Send current list when user connects
  socket.emit("update", todoList);

  // Add new item
  socket.on("newItem", (item) => {
    const todoItem = { id: uuidv4(), value: item };
    todoList.push(todoItem);
    todoNamespace.emit("update", todoList);
  });

  // Update item
  socket.on("updateItem", (itemObj) => {
    const index = todoList.findIndex((it) => it.id === itemObj.id);
    if (index !== -1) {
      todoList[index].value = itemObj.value;
      todoNamespace.emit("update", todoList);
    }
  });

  // Delete item
  socket.on("deleteItem", (id) => {
    todoList = todoList.filter((x) => x.id !== id);
    todoNamespace.emit("update", todoList);
  });

  // Disconnect
  socket.on("disconnect", () => {
    console.log("❌ Client disconnected");
  });
});
