import express from "express";
import jwt from "jsonwebtoken";
import { createRequire } from "module";
import connectDB from "./db.js";

const require = createRequire(import.meta.url);
const { Server } = require("./node_modules/socket.io");
import todo from "./routes/todo.routes.js";
import { createTodo, deleteTodo, getAllTodos, getTodo, updateTodo } from "./contoller/todo.middleware.js";
import { loginUser, signupUser } from "./contoller/auth.middleware.js";

const app = express();
const httpServer = app.listen(8080, () => {
  console.log("app listen in 8080");
});

const io = new Server(httpServer, {
  cors: {
    origin: "*",
    methods: ["GET", "POST"],
  },
});

app.use(express.json());
connectDB();
console.log("Database connected");

app.get("/health", (req, res) => {
  res.json({ status: "ok" });
});

app.use("/todo", todo);

const secret = process.env.JWT_SECRET || "secretKey";

const verifyToken = (token) => {
  if (!token) {
    throw new Error("Authorization token required");
  }

  return jwt.verify(token, secret);
};

const createResponse = (messageId, socket) => ({
  statusCode: 200,
  status(code) {
    this.statusCode = code;
    return this;
  },
  json(data) {
    socket.emit("response", {
      ok: this.statusCode < 400,
      messageId,
      payload: data,
    });
  },
});

const dispatchMessage = async (socket, message) => {
  const { type, payload = {}, messageId } = message;

  try {
    if (type === "health") {
      socket.emit("response", { ok: true, messageId, payload: { status: "ok" } });
      return;
    }

    if (type === "login") {
      await loginUser({ body: payload }, createResponse(messageId, socket));
      return;
    }

    if (type === "signup") {
      await signupUser({ body: payload }, createResponse(messageId, socket));
      return;
    }

    if (type === "createTodo") {
      const req = { body: payload, user: verifyToken(payload.token) };
      await createTodo(req, createResponse(messageId, socket));
      return;
    }

    if (type === "updateTodo") {
      const req = { params: { id: payload.id }, body: payload, user: verifyToken(payload.token) };
      await updateTodo(req, createResponse(messageId, socket));
      return;
    }

    if (type === "deleteTodo") {
      const req = { params: { id: payload.id }, user: verifyToken(payload.token) };
      await deleteTodo(req, createResponse(messageId, socket));
      return;
    }

    if (type === "getAllTodos") {
      const req = { query: {}, user: verifyToken(payload.token) };
      await getAllTodos(req, createResponse(messageId, socket));
      return;
    }

    if (type === "getTodo") {
      const req = { params: { id: payload.id }, user: verifyToken(payload.token) };
      await getTodo(req, createResponse(messageId, socket));
      return;
    }

    socket.emit("response", { ok: false, messageId, error: "Unknown message type" });
  } catch (error) {
    socket.emit("response", { ok: false, messageId, error: error.message || "Request failed" });
  }
};

io.on("connection", (socket) => {
  socket.on("request", async (message) => {
    await dispatchMessage(socket, message);
  });
});