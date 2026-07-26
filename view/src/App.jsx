import React, { useEffect, useState } from "react";
import { LogIn } from "./login/login";
import { SignIn } from "./signin/signup";
import { Todo } from "./TODO/todo";
import { addSocketListener, connectSocket } from "./socket";
import "./App.css";

function App() {
  const [status, setStatus] = useState("Connecting to backend...");
  const [currentPath, setCurrentPath] = useState(window.location.pathname);

  useEffect(() => {
    const syncRoute = () => {
      setCurrentPath(window.location.pathname);
    };

    window.addEventListener("locationchange", syncRoute);
    window.addEventListener("popstate", syncRoute);

    const savedToken = localStorage.getItem("todoAuthToken");
    const path = window.location.pathname;

    if (!savedToken && path !== "/signup") {
      window.history.replaceState(null, "", "/signup");
      setCurrentPath("/signup");
      return;
    }

    if (savedToken && path === "/signup") {
      window.history.replaceState(null, "", "/login");
      setCurrentPath("/login");
      return;
    }

    if (savedToken && path === "/login") {
      window.history.replaceState(null, "", "/todo");
      setCurrentPath("/todo");
      return;
    }

    const socket = connectSocket();
    const cleanup = addSocketListener((event) => {
      if (event.type === "connected") {
        setStatus("Connected to backend");
      }
      if (event.type === "disconnected") {
        setStatus("Backend connection failed");
      }
    });

    if (socket.readyState === WebSocket.OPEN) {
      setStatus("Connected to backend");
    }

    return () => {
      cleanup();
      window.removeEventListener("locationchange", syncRoute);
      window.removeEventListener("popstate", syncRoute);
    };
  }, []);

  const renderPage = () => {
    if (currentPath === "/todo") {
      return <Todo />;
    }
    if (currentPath === "/login") {
      return <LogIn />;
    }
    return <SignIn />;
  };

  return (
    <main className="app-shell">
      <section className="status-panel">
        <h1>Authentication Flow</h1>
        <p>{status}</p>
      </section>
      <section className="auth-panel">{renderPage()}</section>
    </main>
  );
}

export default App;
