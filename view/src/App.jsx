import React, { useEffect, useState } from "react";
import axios from "axios";

function App() {
  const [status, setStatus] = useState("Connecting to backend...");

  useEffect(() => {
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

  return (
    <div>
      <h1>Frontend Backend Connection</h1>
      <p>{status}</p>
    </div>
  );
}

export default App;
