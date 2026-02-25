import React, { useState } from "react";

function Login({ setPage, setRole }) {
  const [userId, setUserId] = useState("");
  const [password, setPassword] = useState("");

  // load / seed users from localStorage
  const getUsers = () => {
    const stored = JSON.parse(localStorage.getItem("users")) || [];
    const defaults = [
      { id: "2400033225", password: "janu", role: "student" },
      { id: "2400032574", password: "vinay", role: "faculty" }
    ];

    // make sure defaults always exist
    defaults.forEach((d) => {
      if (!stored.find((u) => u.id === d.id)) {
        stored.push(d);
      }
    });

    localStorage.setItem("users", JSON.stringify(stored));
    return stored;
  };


  const [error, setError] = useState("");

  const handleLogin = () => {
    setError("");
    const uid = userId.trim();
    const pwd = password.trim();
    if (!uid || !pwd) {
      setError("Please enter credentials");
      return;
    }

    const usersList = getUsers();
    const foundUser = usersList.find((u) => u.id === uid);

    if (!foundUser || foundUser.password !== pwd) {
      setError("Invalid ID or Password");
      return;
    }

    // login successful
    localStorage.setItem(
      "currentUser",
      JSON.stringify({ id: userId, role: foundUser.role })
    );

    setRole(foundUser.role);
  };

  return (
    <>
      <header>
        <div className="erp-title">EduNexis</div>
        <div className="erp-subtitle">
          Faculty and Student Portal
        </div>
      </header>

      <div className="wrapper">
        <div className="erp-card">
          <h3>Welcome to EduNexis</h3>

          <div className="login-form">
          {error && <p className="error">{error}</p>}

            <label>User ID</label>
            <input
              type="text"
              placeholder="Enter your user id"
              value={userId}
              onChange={(e) => setUserId(e.target.value)}
            />

            <label>Password</label>
            <input
              type="password"
              placeholder="Enter your password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
            />


            <button onClick={handleLogin}>
              Login
            </button>

            <div style={{ textAlign: "center", marginTop: "0.8rem" }}>
              <button
                type="button"
                className="small-link"
                onClick={() => setPage("register")}
              >
                New User? Register Here
              </button>
            </div>

          </div>
        </div>
      </div>
    </>
  );
}

export default Login;