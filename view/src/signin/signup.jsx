import React, { useEffect, useState } from "react";
import axios from "axios";
import "./signup.css";

export const SignIn = () => {
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [status, setStatus] = useState("");
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    const savedToken = localStorage.getItem("todoAuthToken");
    if (savedToken) {
      axios.defaults.headers.common["Authorization"] = `Bearer ${savedToken}`;
    }
  }, []);

  const handleSubmit = async (event) => {
    event.preventDefault();
    setStatus("");
    setLoading(true);

    try {
      const response = await axios.post("/api/todo/signup", { name, email, password });
      const token = response.data?.token;
      if (token) {
        localStorage.setItem("todoAuthToken", token);
        axios.defaults.headers.common["Authorization"] = `Bearer ${token}`;
      }
      setStatus("Signup successful! Redirecting to login...");
      console.log("Signup response:", response.data);
      window.history.replaceState(null, "", "/login");
      window.location.pathname = "/login";
    } catch (error) {
      if (error.response) {
        setStatus(error.response.data?.error || "Signup failed");
      } else {
        setStatus("Unable to reach backend");
      }
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="signin-page">
      <div className="signin-card">
        <div className="signin-hero">
          <h1>Create your account</h1>
          <p>Register and receive a secure token for protected todo requests.</p>
        </div>

        <form className="signin-form" onSubmit={handleSubmit}>
          <label htmlFor="name">Full name</label>
          <input
            id="name"
            type="text"
            value={name}
            onChange={(e) => setName(e.target.value)}
            placeholder="Your name"
            required
          />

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
            placeholder="Choose a strong password"
            required
          />

          <button type="submit" disabled={loading}>
            {loading ? "Creating account..." : "Sign Up"}
          </button>

          {status && <p className="signin-status">{status}</p>}
        </form>
      </div>
    </div>
  );
};