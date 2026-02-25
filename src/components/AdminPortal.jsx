import React, { useState, useEffect } from "react";
import "../App.css";

const safeParse = (str, fallback) => {
  try {
    const parsed = JSON.parse(str);
    return parsed || fallback;
  } catch {
    return fallback;
  }
};

function AdminPortal({ setRole }) {
  const [users, setUsers] = useState([]);
  const [courses, setCourses] = useState([]);

  useEffect(() => {
    const u = safeParse(localStorage.getItem("users"), []);
    const c = safeParse(localStorage.getItem("courses"), []);

    setUsers(Array.isArray(u) ? u : []);
    setCourses(Array.isArray(c) ? c : []);
  }, []);

  const saveCourses = (updated) => {
    setCourses(updated);
    localStorage.setItem("courses", JSON.stringify(updated));
  };

  const saveUsers = (updated) => {
    setUsers(updated);
    localStorage.setItem("users", JSON.stringify(updated));
  };

  const approveCourse = (id) => {
    const updated = courses.map(c =>
      c.id === id ? { ...c, status: "approved" } : c
    );
    saveCourses(updated);
  };

  const rejectCourse = (id) => {
    const updated = courses.filter(c => c.id !== id);
    saveCourses(updated);
  };

  const deleteUser = (id) => {
    const updated = users.filter(u => u.id !== id);
    saveUsers(updated);
  };

  const changeUserRole = (id, newRole) => {
    const updated = users.map(u =>
      u.id === id ? { ...u, role: newRole } : u
    );
    saveUsers(updated);
  };

  const pendingCourses = courses.filter(c => c.status === "pending");
  const approvedCourses = courses.filter(c => c.status === "approved");

  return (
    <div className="portal-bg">
      <div className="header" style={{ position: "relative" }}>
        <h1>EduNexis Admin Dashboard</h1>
        <p>Approve subjects and manage the platform.</p>

        <div style={{ position: "absolute", right: "40px", top: "30px" }}>
          <button
            style={{
              padding: "8px 18px",
              borderRadius: "8px",
              border: "none",
              background: "white",
              cursor: "pointer",
              fontWeight: "600"
            }}
            onClick={() => {
              localStorage.removeItem("currentUser");
              setRole(null);
            }}
          >
            Logout
          </button>
        </div>
      </div>

      <div className="portal-card">

        {/* SYSTEM OVERVIEW */}
        <h2>System Overview</h2>
        <div style={{ display: "flex", gap: "30px", marginBottom: "20px" }}>
          <p><strong>Total Users:</strong> {users.length}</p>
          <p><strong>Total Subjects:</strong> {courses.length}</p>
          <p><strong>Pending:</strong> {pendingCourses.length}</p>
          <p><strong>Approved:</strong> {approvedCourses.length}</p>
        </div>

        <hr />

        {/* USER MANAGEMENT */}
        <h3>Registered Users</h3>
        {users.length === 0 ? (
          <p>No users found.</p>
        ) : (
          <table style={{ width: "100%", marginBottom: "20px" }}>
            <thead>
              <tr>
                <th>ID</th>
                <th>Role</th>
                <th>Actions</th>
              </tr>
            </thead>
            <tbody>
              {users.map(u => (
                <tr key={u.id}>
                  <td>{u.id}</td>
                  <td>
                    <select
                      value={u.role}
                      onChange={(e) => changeUserRole(u.id, e.target.value)}
                    >
                      <option value="student">Student</option>
                      <option value="faculty">Faculty</option>
                      <option value="creator">Content Creator</option>
                      <option value="admin">Admin</option>
                    </select>
                  </td>
                  <td>
                    <button
                      onClick={() => deleteUser(u.id)}
                      style={{ background: "#e74c3c", color: "white" }}
                    >
                      Delete
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        )}

        <hr />

        {/* PENDING SUBJECTS */}
        <h3>Pending Subjects</h3>
        {pendingCourses.length === 0 ? (
          <p>No pending subjects.</p>
        ) : (
          pendingCourses.map(c => (
            <div key={c.id} style={{ marginBottom: "15px" }}>
              <strong>{c.title}</strong> — {c.desc}
              <br />
              <button onClick={() => approveCourse(c.id)}>Approve</button>
              <button
                onClick={() => rejectCourse(c.id)}
                style={{
                  marginLeft: "10px",
                  background: "#e74c3c",
                  color: "white"
                }}
              >
                Reject
              </button>
            </div>
          ))
        )}

        <hr />

        {/* APPROVED SUBJECTS */}
        <h3>Approved Subjects</h3>
        {approvedCourses.length === 0 ? (
          <p>No approved subjects yet.</p>
        ) : (
          approvedCourses.map(c => (
            <div key={c.id}>
              <strong>{c.title}</strong>
            </div>
          ))
        )}

      </div>
    </div>
  );
}

export default AdminPortal;