import React, { useState, useEffect } from "react";
import "./App.css";

import Login from "./components/Login";
import Register from "./components/Register";
import FacultyPortal from "./components/FacultyPortal";
import StudentPortal from "./components/StudentPortal";
import AdminPortal from "./components/AdminPortal";
import ContentCreator from "./components/ContentCreator";

function App() {
  const [page, setPage] = useState("login");
  const [role, setRole] = useState(null);

  // 🔁 Restore session on refresh
  useEffect(() => {
    try {
      const user = JSON.parse(localStorage.getItem("currentUser"));
      if (user && user.role) {
        setRole(user.role);
      }
    } catch (e) {
      console.error("Failed to parse currentUser from localStorage", e);
      localStorage.removeItem("currentUser");
    }
  }, []);

  return (
    <>
      {/* LOGIN PAGE */}
      {page === "login" && !role && (
        <Login setPage={setPage} setRole={setRole} />
      )}

      {/* REGISTER PAGE */}
      {page === "register" && !role && (
        <Register setPage={setPage} />
      )}

      {/* ADMIN PORTAL */}
      {role === "admin" && (
        <AdminPortal setRole={setRole} />
      )}

      {/* CONTENT CREATOR PORTAL */}
      {role === "creator" && (
        <ContentCreator setRole={setRole} />
      )}

      {/* FACULTY PORTAL */}
      {role === "faculty" && (
        <FacultyPortal setRole={setRole} />
      )}

      {/* STUDENT PORTAL */}
      {role === "student" && (
        <StudentPortal setRole={setRole} />
      )}
    </>
  );
}

export default App;