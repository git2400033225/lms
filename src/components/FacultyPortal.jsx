import React, { useState, useEffect } from "react";
import "../App.css";

const safeParse = (str, fallback) => {
  try { return JSON.parse(str); } catch { return fallback; }
};

function FacultyPortal({ setRole }) {

  const [activeTab, setActiveTab] = useState("home");
  const [assignedTests, setAssignedTests] = useState({});
  const [quizResults, setQuizResults] = useState([]);
  const [studentAssignments, setStudentAssignments] = useState([]);
  const [approvedCourses, setApprovedCourses] = useState([]);
  const [announcements, setAnnouncements] = useState([]);

  const subjects = {
    DSA: { progress: 82, topics: ["Arrays", "Strings", "DP"] },
    OS: { progress: 70, topics: ["Scheduling", "Deadlocks"] },
    CN: { progress: 65, topics: ["OSI Model", "TCP/IP"] },
    AIML: { progress: 75, topics: ["Regression", "Neural Networks"] },
    LLM: { progress: 60, topics: ["Transformers", "Prompt Engineering"] }
  };

  /* ================= LOAD DATA ================= */

  useEffect(() => {
    const results = safeParse(localStorage.getItem("quizResults"), []) || [];
    const assignments = safeParse(localStorage.getItem("assignments"), []) || [];
    const facultyTests = safeParse(localStorage.getItem("facultyAssignedTests"), {}) || {};
    const allCourses = safeParse(localStorage.getItem("courses"), []) || [];
    const approved = allCourses.filter(c=>c.status === "approved");

    setQuizResults(results);
    setStudentAssignments(assignments);
    setAssignedTests(facultyTests);
    setApprovedCourses(approved);

    // migrate previous single announcement if present
    let ann = safeParse(localStorage.getItem("announcements"), null);
    if (!ann) {
      const old = localStorage.getItem("announcement");
      if (old) {
        ann = [old];
        localStorage.setItem("announcements", JSON.stringify(ann));
        localStorage.removeItem("announcement");
      }
    }
    if (ann) {
      if (Array.isArray(ann)) setAnnouncements(ann);
      else setAnnouncements([ann]);
    }
  }, []);

  /* ================= ASSIGN TEST ================= */

  const assignTest = (subject) => {
    const updated = {
      ...assignedTests,
      [subject]: [...(assignedTests[subject] || []), `MCQ Test ${ (assignedTests[subject]?.length || 0) + 1 }`]
    };

    setAssignedTests(updated);
    localStorage.setItem("facultyAssignedTests", JSON.stringify(updated));
  };

  const deleteTest = (subject, index) => {
    const updated = { ...assignedTests };
    updated[subject].splice(index, 1);

    setAssignedTests(updated);
    localStorage.setItem("facultyAssignedTests", JSON.stringify(updated));
  };

  /* ================= UI ================= */

  return (
    <div className="portal-bg">

      {/* HEADER */}
      <div className="header" style={{ position: "relative" }}>
        <h1>EduNexis Faculty Portal</h1>
        <p>
          Faculty ID: {safeParse(localStorage.getItem("currentUser"), {})?.id || ""}
        </p>
        <p>Monitor student progress, assign tests, and review submissions.</p>
        {announcements.length > 0 && announcements.map((a,i)=>(
          <p key={i} style={{marginTop:'10px',fontStyle:'italic',fontSize:'0.9rem',color:'#222'}}>
            Announcement !! {a}
          </p>
        ))}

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

        {/* TABS */}
        <div className="tabs">
          <button onClick={() => setActiveTab("home")}>Home</button>
          <button onClick={() => setActiveTab("courses")}>Student Courses</button>
          <button onClick={() => setActiveTab("assign")}>Assign Test</button>
          <button onClick={() => setActiveTab("submissions")}>Student Submissions</button>
        </div>

        {/* HOME */}
        {activeTab === "home" && (
          <>
            <h2>Student Progress Overview</h2>
            {Object.keys(subjects).map((sub) => {
              const assignCount = assignedTests[sub]?.length || 0;
              const assignSubCount = studentAssignments.filter(a => a.subject === sub).length;
              const quizSubCount = quizResults.filter(q => q.subject === sub).length;
              return (
                <div key={sub} style={{ marginBottom: "20px" }}>
                  <strong>{sub}</strong>
                  <div style={{ height: "8px", background: "#ddd", borderRadius: "10px" }}>
                    <div style={{
                      width: `${subjects[sub].progress}%`,
                      height: "100%",
                      background: "linear-gradient(to right,#43cea2,#f093fb)",
                      borderRadius: "10px"
                    }}></div>
                  </div>
                  <p>{subjects[sub].progress}%</p>
                  <p style={{ fontSize: "0.9rem", color: "#333" }}>
                    Assigned tests: {assignCount} | Assign subs: {assignSubCount} | Quiz subs: {quizSubCount}
                  </p>
                </div>
              );
            })}
          </>
        )}

        {/* STUDENT COURSES */}
        {activeTab === "courses" && (
          <>
            <h2>Student Courses & Topics</h2>
            {approvedCourses.length > 0 && (
              <>
                <h3>Approved Courses</h3>
                {approvedCourses.map((c,i)=> (
                  <div key={i} style={{ marginBottom: "20px" }}>
                    <h3>{c.title}</h3>
                    <p>{c.desc}</p>
                  </div>
                ))}
              </>
            )}
            {Object.keys(subjects).map((sub) => (
              <div key={sub} style={{ marginBottom: "20px" }}>
                <h3>{sub}</h3>
                <ul>
                  {subjects[sub].topics.map((topic, i) => (
                    <li key={i}>{topic}</li>
                  ))}
                </ul>
              </div>
            ))}
          </>
        )}

        {/* ASSIGN TEST */}
        {activeTab === "assign" && (
          <>
            <h2>Assign Tests (MCQ, 10Q each)</h2>

            {Object.keys(subjects).map((sub) => (
              <div key={sub} style={{ marginBottom: "30px" }}>
                <h3>{sub}</h3>
                <p>Assigned Tests:</p>

                {assignedTests[sub]?.map((test, i) => (
                  <div key={i} style={{ marginBottom: "5px" }}>
                    • {test}
                    <button
                      style={{ marginLeft: "10px" }}
                      onClick={() => deleteTest(sub, i)}
                    >
                      Delete
                    </button>
                  </div>
                ))}

                <button onClick={() => assignTest(sub)}>
                  Assign MCQ Test
                </button>
              </div>
            ))}
          </>
        )}

        {/* STUDENT SUBMISSIONS */}
        {activeTab === "submissions" && (
          <>
            <h2>Student Submissions</h2>

            <h3>Assignments</h3>
            {studentAssignments.length === 0 ? (
              <p>No assignment submissions.</p>
            ) : (
              studentAssignments.map((a, i) => (
                <div key={i}>
                  Assignment - {a.subject}
                  <br />
                  <small>{a.date}</small>
                </div>
              ))
            )}

            <h3 style={{ marginTop: "20px" }}>Test Results</h3>
            {quizResults.length === 0 ? (
              <p>No test attempts yet.</p>
            ) : (
              quizResults.map((t, i) => (
                <div key={i}>
                  {t.subject} - {t.score}/20
                  <br />
                  <small>{t.date}</small>
                </div>
              ))
            )}
          </>
        )}

      </div>
    </div>
  );
}

export default FacultyPortal;