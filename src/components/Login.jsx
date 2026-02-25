import React, { useState } from "react";

// safe parse utility for localStorage
const safeParse = (str, fallback) => {
  try { return JSON.parse(str); } catch { return fallback; }
};

function Login({ setPage, setRole }) {

  const [id, setId] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");

  // ensure default accounts are always present in localStorage
  const getUsers = () => {
    const stored = safeParse(localStorage.getItem("users"), []) || [];
    const defaults = [
      { id: "2400033225", password: "janu", role: "student" },
      { id: "2400032574", password: "vinay", role: "faculty" },
      { id: "2400033231", password: "lekha", role: "admin" },
      { id: "2400032500", password: "sreeja", role: "creator" }
    ];
    defaults.forEach(d => {
      if (!stored.find(u => u.id === d.id)) stored.push(d);
    });
    localStorage.setItem("users", JSON.stringify(stored));
    return stored;
  };

  const handleLogin = () => {
    setError("");
    const uid = id.trim();
    const pwd = password.trim();
    if (!uid || !pwd) {
      setError("Please enter credentials");
      return;
    }

    const users = getUsers();
    const user = users.find(u => u.id === uid && u.password === pwd);
    if (!user) {
      setError("Invalid ID or Password");
      return;
    }

    localStorage.setItem(
      "currentUser",
      JSON.stringify({ id: uid, role: user.role })
    );
    setRole(user.role);
  };

  return (
    <div style={styles.container}>
      <div style={styles.card}>
        <h2>EduNexis LMS Login</h2>
        {error && <p style={{color:'#c0392b', margin:'0.5rem 0'}}>{error}</p>}
        <input
          type="text"
          placeholder="User ID"
          value={id}
          onChange={(e) => setId(e.target.value)}
          style={styles.input}
        />

        <input
          type="password"
          placeholder="Password"
          value={password}
          onChange={(e) => setPassword(e.target.value)}
          style={styles.input}
        />

        <button onClick={handleLogin} style={styles.button}>
          Login
        </button>

        <p style={{ marginTop: "15px" }}>
          New User?{" "}
          <span
            style={styles.link}
            onClick={() => setPage("register")}
          >
            Register Here
          </span>
        </p>
      </div>
    </div>
  );
}

const styles = {
  container: {
    minHeight: "100vh",
    display: "flex",
    justifyContent: "center",
    alignItems: "center",
    background: "linear-gradient(135deg,#fafcff,#e0ffe6)"
  },
  card: {
    background: "#ffffff",
    padding: "40px",
    borderRadius: "20px",
    boxShadow: "0 10px 30px rgba(0,0,0,0.1)",
    width: "350px",
    textAlign: "center"
  },
  input: {
    width: "100%",
    padding: "12px",
    margin: "10px 0",
    borderRadius: "10px",
    border: "1px solid #ddd"
  },
  button: {
    width: "100%",
    padding: "12px",
    borderRadius: "10px",
    border: "none",
    background: "linear-gradient(90deg,#47beb7,#ffc7e1)",
    fontWeight: "bold",
    cursor: "pointer"
  },
  link: {
    color: "#47beb7",
    fontWeight: "bold",
    cursor: "pointer"
  }
};

export default Login;