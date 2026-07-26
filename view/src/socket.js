import { io } from "./socket.io-client";

const SOCKET_URL = import.meta.env.VITE_SOCKET_URL || "http://localhost:8080";

let socket = null;
let pendingRequests = new Map();
let listeners = new Set();

const notifyListeners = (event) => {
  listeners.forEach((listener) => listener(event));
};

const ensureSocket = () => {
  if (socket) {
    return socket;
  }

  socket = io(SOCKET_URL, {
    transports: ["websocket"],
    reconnection: true,
  });

  socket.on("connect", () => {
    notifyListeners({ type: "connected" });
  });

  socket.on("disconnect", () => {
    notifyListeners({ type: "disconnected" });
  });

  socket.on("connect_error", () => {
    notifyListeners({ type: "error" });
  });

  socket.on("response", (message) => {
    if (message?.messageId && pendingRequests.has(message.messageId)) {
      const pending = pendingRequests.get(message.messageId);
      pendingRequests.delete(message.messageId);

      if (message.ok) {
        pending.resolve(message);
      } else {
        pending.reject(new Error(message.error || "Request failed"));
      }
    }
  });

  return socket;
};

export const connectSocket = () => ensureSocket();

export const addSocketListener = (listener) => {
  listeners.add(listener);
  return () => listeners.delete(listener);
};

export const sendSocketRequest = (type, payload = {}) => {
  return new Promise((resolve, reject) => {
    const socketInstance = ensureSocket();
    const messageId = `${type}-${Date.now()}-${Math.random().toString(16).slice(2)}`;

    pendingRequests.set(messageId, { resolve, reject });
    socketInstance.emit("request", { type, payload, messageId });
  });
};
