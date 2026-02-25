import React, { useState } from "react";
import "./App.css";

import Login from "./components/Login";
import Register from "./components/Register";
import FacultyPortal from "./components/FacultyPortal";
import StudentPortal from "./components/StudentPortal";

function App() {
  const [page, setPage] = useState("login");
  const [role, setRole] = useState(null);

  // restore session if present
  React.useEffect(() => {
    const u = JSON.parse(localStorage.getItem("currentUser"));
    if (u && u.role) {
      setRole(u.role);
    }
  }, []);

  return (
    <>
      {page === "login" && !role && (
        <Login setPage={setPage} setRole={setRole} />
      )}

      {page === "register" && !role && (
        <Register setPage={setPage} />
      )}

      {role === "faculty" && (
        <FacultyPortal setRole={setRole} />
      )}

      {role === "student" && (
        <StudentPortal setRole={setRole} />
      )}
    </>
  );
}

export default App;