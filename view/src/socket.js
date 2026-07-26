const SOCKET_URL = import.meta.env.VITE_SOCKET_URL || "ws://localhost:8080";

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

  socket = new WebSocket(SOCKET_URL);

  socket.addEventListener("open", () => {
    notifyListeners({ type: "connected" });
  });

  socket.addEventListener("close", () => {
    notifyListeners({ type: "disconnected" });
  });

  socket.addEventListener("error", () => {
    notifyListeners({ type: "error" });
  });

  socket.addEventListener("message", (event) => {
    try {
      const message = JSON.parse(event.data);
      if (message?.messageId && pendingRequests.has(message.messageId)) {
        const pending = pendingRequests.get(message.messageId);
        pendingRequests.delete(message.messageId);

        if (message.ok) {
          pending.resolve(message);
        } else {
          pending.reject(new Error(message.error || "Request failed"));
        }
      }
    } catch (error) {
      console.error("Failed to parse socket message", error);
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
    socketInstance.send(JSON.stringify({ type, payload, messageId }));
  });
};
