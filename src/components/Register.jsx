import React, { useState } from "react";

const safeParse = (str, fallback) => {
  try { return JSON.parse(str); } catch { return fallback; }
};

function Register({ setPage }) {
  // display header same as login

  const [id, setId] = useState("");
  const [password, setPassword] = useState("");
  const [role, setRole] = useState("student");
  const [error, setError] = useState("");

  const handleRegister = () => {
    setError("");
    const tid = id.trim();
    const tpwd = password.trim();
    if (!tid || !tpwd) {
      setError("Fill all fields");
      return;
    }

    // load existing users and ensure defaults seeded (reuse similar logic)
    const stored = safeParse(localStorage.getItem("users"), []) || [];
    const defaults = [
      { id: "2400033225", password: "janu", role: "student" },
      { id: "2400032574", password: "vinay", role: "faculty" },
      { id: "2400033231", password: "lekha", role: "admin" },
      { id: "2400032500", password: "sreeja", role: "creator" }
    ];
    defaults.forEach((d) => {
      if (!stored.find((u) => u.id === d.id)) stored.push(d);
    });

    const exists = stored.find((u) => u.id === id);
    if (exists) {
      setError("ID already exists");
      return;
    }

    const newUser = { id: tid, password: tpwd, role };
    const updated = [...stored, newUser];
    localStorage.setItem("users", JSON.stringify(updated));

    alert("Registration Successful! You can now login.");
    setPage("login");
  };

  return (
    <>
      <header>
        <div className="erp-title">EduNexis</div>
        <div className="erp-subtitle">Create your account</div>
      </header>
      <div className="auth-container">
        <h2>Register</h2>
        {error && <p className="error">{error}</p>}

      <input
        type="text"
        placeholder="ID"
        value={id}
        onChange={e => setId(e.target.value)}
      />

      <input
        type="password"
        placeholder="Password"
        value={password}
        onChange={e => setPassword(e.target.value)}
      />

      <select value={role} onChange={e => setRole(e.target.value)}>
        <option value="student">Student</option>
        <option value="faculty">Faculty</option>
        <option value="admin">Admin</option>
        <option value="creator">Content Creator</option>
      </select>

      <button onClick={handleRegister}>Register</button>

      <p onClick={() => setPage("login")} style={{ cursor: "pointer" }}>
        Already have account? Login
      </p>
    </div>
  </>
  );
}

export default Register;