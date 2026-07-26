const normalizeUrl = (url) => {
  if (!url) return "ws://localhost:8080";
  if (url.startsWith("http://")) return `ws://${url.slice("http://".length)}`;
  if (url.startsWith("https://")) return `wss://${url.slice("https://".length)}`;
  return url;
};

export const io = (url, _options = {}) => {
  const socketUrl = normalizeUrl(url);
  const ws = new WebSocket(socketUrl);
  const listeners = {};

  const notify = (event, payload) => {
    (listeners[event] || []).forEach((listener) => listener(payload));
  };

  ws.addEventListener("open", () => notify("connect"));
  ws.addEventListener("close", () => notify("disconnect"));
  ws.addEventListener("error", () => notify("connect_error"));
  ws.addEventListener("message", (event) => {
    try {
      const payload = JSON.parse(event.data);
      if (payload && typeof payload === "object") {
        notify("message", payload);
        if (payload.event) {
          notify(payload.event, payload.data ?? payload);
        }
      }
    } catch (error) {
      console.error("Failed to parse socket payload", error);
    }
  });

  return {
    on(event, callback) {
      listeners[event] = listeners[event] || [];
      listeners[event].push(callback);
      return this;
    },
    off(event, callback) {
      listeners[event] = (listeners[event] || []).filter((listener) => listener !== callback);
      return this;
    },
    emit(event, payload) {
      if (ws.readyState === WebSocket.OPEN) {
        ws.send(JSON.stringify({ event, data: payload }));
      }
      return this;
    },
    disconnect() {
      ws.close();
      return this;
    },
  };
};
