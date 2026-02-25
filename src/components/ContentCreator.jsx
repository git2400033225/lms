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

function ContentCreator({ setRole }) {
  const [title, setTitle] = useState("");
  const [desc, setDesc] = useState("");
  const [courses, setCourses] = useState([]);

  useEffect(() => {
    const stored = safeParse(localStorage.getItem("courses"), []);
    setCourses(Array.isArray(stored) ? stored : []);
  }, []);

  const logout = () => {
    localStorage.removeItem("currentUser");
    setRole(null);
  };

  const saveCourses = (updated) => {
    setCourses(updated);
    localStorage.setItem("courses", JSON.stringify(updated));
  };

  const addCourse = () => {
    if (!title.trim()) return alert("Enter course title");

    const newCourse = {
      id: Date.now(),
      title: title.trim(),
      desc,
      status: "draft",
      createdAt: new Date().toLocaleString()
    };

    saveCourses([...courses, newCourse]);
    setTitle("");
    setDesc("");
  };

  const submitForReview = (id) => {
    const updated = courses.map(c =>
      c.id === id ? { ...c, status: "pending" } : c
    );
    saveCourses(updated);
  };

  return (
    <div className="portal-bg">
      <div className="header" style={{ position: "relative" }}>
        <h1>EduNexis Content Creator</h1>
        <p>Create and manage course subjects.</p>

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
            onClick={logout}
          >
            Logout
          </button>
        </div>
      </div>

      <div className="portal-card">
        <h2>Add New Subject</h2>

        <div style={{ marginBottom: "20px" }}>
          <input
            type="text"
            placeholder="Course title"
            value={title}
            onChange={(e) => setTitle(e.target.value)}
            style={{ width: "40%", padding: "8px", marginRight: "10px" }}
          />

          <input
            type="text"
            placeholder="Description"
            value={desc}
            onChange={(e) => setDesc(e.target.value)}
            style={{ width: "40%", padding: "8px", marginRight: "10px" }}
          />

          <button onClick={addCourse}>Add Course</button>
        </div>

        <h3>Your Subjects</h3>

        {courses.length === 0 ? (
          <p>No subjects created yet.</p>
        ) : (
          courses.map((c) => (
            <div key={c.id} style={{ marginBottom: "15px" }}>
              <strong>{c.title}</strong>

              <span style={{
                marginLeft: "10px",
                padding: "4px 8px",
                borderRadius: "6px",
                background:
                  c.status === "approved"
                    ? "#2ecc71"
                    : c.status === "pending"
                    ? "#f39c12"
                    : "#95a5a6",
                color: "white",
                fontSize: "0.8rem"
              }}>
                {c.status.toUpperCase()}
              </span>

              <p>{c.desc}</p>
              <small>{c.createdAt}</small>

              {c.status === "draft" && (
                <div>
                  <button
                    style={{ marginTop: "5px" }}
                    onClick={() => submitForReview(c.id)}
                  >
                    Submit for Review
                  </button>
                </div>
              )}
            </div>
          ))
        )}
      </div>
    </div>
  );
}

export default ContentCreator;