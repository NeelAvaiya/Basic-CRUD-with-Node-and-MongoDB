import React, { useState } from "react";
import axios from "axios";
import "./login.css";

export const LogIn = () => {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [status, setStatus] = useState("");
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (event) => {
    event.preventDefault();
    setStatus("");
    setLoading(true);

    try {
      const response = await axios.post("/api/todo/login", { email, password });
      const token = response.data?.token;
      if (token) {
        localStorage.setItem("todoAuthToken", token);
        axios.defaults.headers.common["Authorization"] = `Bearer ${token}`;
      }
      setStatus("Login successful! Redirecting to Todo page...");
      console.log("Login response:", response.data);
      window.location.pathname = "/todo";
    } catch (error) {
      if (error.response) {
        setStatus(error.response.data?.error || "Login failed");
      } else {
        setStatus("Unable to reach backend");
      }
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="login-page">
      <div className="login-card">
        <div className="login-hero">
          <h1>Welcome Back</h1>
          <p>Login to continue to your todo dashboard.</p>
        </div>

        <form className="login-form" onSubmit={handleSubmit}>
          <label htmlFor="email">Email address</label>
          <input
            id="email"
            type="email"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            placeholder="you@example.com"
            required
          />

          <label htmlFor="password">Password</label>
          <input
            id="password"
            type="password"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            placeholder="Enter your password"
            required
          />

          <button type="submit" disabled={loading}>
            {loading ? "Signing in..." : "Sign In"}
          </button>

          {status && <p className="login-status">{status}</p>}
        </form>
      </div>
    </div>
  );
};