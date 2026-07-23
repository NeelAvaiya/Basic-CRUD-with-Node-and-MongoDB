import React, { useEffect, useState } from "react";
import { LogIn } from "./login/login";
import { SignIn } from "./signin/signup";
import { Todo } from "./TODO/todo";
import axios from "axios";
import "./App.css";

function App() {
  const [status, setStatus] = useState("Connecting to backend...");
  const [currentPath, setCurrentPath] = useState(window.location.pathname);

  useEffect(() => {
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

    if (savedToken) {
      axios.defaults.headers.common["Authorization"] = `Bearer ${savedToken}`;
    }

    axios
      .get("/health")
      .then((response) => {
        setStatus("Connected to backend");
        console.log("Backend response:", response.data);
      })
      .catch((error) => {
        console.error("Backend connection error:", error);
        if (error.response) {
          setStatus(`Backend reachable: ${error.response.status} ${error.response.statusText}`);
        } else {
          setStatus("Backend connection failed");
        }
      });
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
