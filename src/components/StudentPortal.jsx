import React, { useState, useEffect, useCallback } from "react";
import "../App.css";

function StudentPortal({ setRole }) {

  const [activeTab, setActiveTab] = useState("home");
  const [note, setNote] = useState("");

  const [currentSubject, setCurrentSubject] = useState(null);
  const [quizQuestions, setQuizQuestions] = useState([]);
  const [answers, setAnswers] = useState([]);
  const [currentQ, setCurrentQ] = useState(0);
  const [timeLeft, setTimeLeft] = useState(60);

  const [showQuiz, setShowQuiz] = useState(false);
  const [showResult, setShowResult] = useState(false);
  const [score, setScore] = useState(0);

  const [submittedAssignments, setSubmittedAssignments] = useState([]);
  const [quizResults, setQuizResults] = useState([]);
  const [facultyAssignedTests, setFacultyAssignedTests] = useState({});

  /* ================= LOAD STORAGE ================= */

  useEffect(() => {
    const storedAssignments = JSON.parse(localStorage.getItem("assignments")) || [];
    const storedResults = JSON.parse(localStorage.getItem("quizResults")) || [];
    const storedFacultyTests = JSON.parse(localStorage.getItem("facultyAssignedTests")) || {};
    const savedNote = localStorage.getItem("note") || "";

    setSubmittedAssignments(storedAssignments);
    setQuizResults(storedResults);
    setFacultyAssignedTests(storedFacultyTests);
    setNote(savedNote);
  }, []);

  /* ================= SUBJECT DATA ================= */

  const subjects = {
    DSA: { progress: 82, topics: ["Arrays", "Strings", "Dynamic Programming"] },
    OS: { progress: 70, topics: ["Scheduling", "Deadlocks"] },
    CN: { progress: 65, topics: ["OSI Model", "TCP/IP"] },
    AIML: { progress: 75, topics: ["Regression", "Neural Networks"] },
    LLM: { progress: 60, topics: ["Transformers", "Prompt Engineering"] }
  };

  /* ================= QUESTION BANK ================= */

  const questionBank = {
    DSA: [
      { q: "Which data structure follows LIFO?", o: ["Queue","Stack","Tree","Graph"], a: 1 },
      { q: "Binary search complexity?", o: ["O(n)","O(log n)","O(n²)","O(1)"], a: 1 },
      { q: "FIFO structure?", o: ["Stack","Queue","Tree","Graph"], a: 1 },
      { q: "DFS uses?", o: ["Queue","Stack","Heap","None"], a: 1 },
      { q: "Tree is?", o: ["Linear","Non-linear","Primitive","None"], a: 1 },
      { q: "Hash table average time?", o: ["O(1)","O(n)","O(n²)","O(log n)"], a: 0 },
      { q: "Heap used for?", o: ["Sorting","Searching","Graph","None"], a: 0 },
      { q: "Recursion uses?", o: ["Queue","Stack","Heap","None"], a: 1 },
      { q: "QuickSort best case?", o: ["O(n log n)","O(n²)","O(n)","O(1)"], a: 0 },
      { q: "Graph is?", o: ["Linear","Non-linear","Primitive","None"], a: 1 }
    ]
  };

  /* ================= START QUIZ ================= */

  const startQuiz = (subject) => {
    setQuizQuestions(questionBank[subject] || questionBank.DSA);
    setAnswers(Array(10).fill(null));
    setCurrentQ(0);
    setTimeLeft(60);
    setCurrentSubject(subject);
    setShowQuiz(true);
    setShowResult(false);
  };

  /* ================= SUBMIT QUIZ ================= */

  const submitQuiz = useCallback(() => {

    let total = 0;
    answers.forEach((ans, i) => {
      if (ans === quizQuestions[i]?.a) total += 2;
    });

    setScore(total);

    const newTest = {
      subject: currentSubject,
      score: total,
      date: new Date().toLocaleString()
    };

    const updated = [...quizResults, newTest];
    setQuizResults(updated);
    localStorage.setItem("quizResults", JSON.stringify(updated));

    setShowQuiz(false);
    setShowResult(true);

  }, [answers, quizQuestions, currentSubject, quizResults]);

  /* ================= TIMER ================= */

  useEffect(() => {
    if (!showQuiz) return;

    const timer = setInterval(() => {
      setTimeLeft(prev => {
        if (prev <= 1) {
          submitQuiz();
          return 0;
        }
        return prev - 1;
      });
    }, 1000);

    return () => clearInterval(timer);

  }, [showQuiz, submitQuiz]);

  /* ================= SUBMIT ASSIGNMENT ================= */

  const submitAssignment = (subject) => {
    const newAssignment = {
      subject,
      date: new Date().toLocaleString()
    };

    const updatedAssignments = [...submittedAssignments, newAssignment];

    setSubmittedAssignments(updatedAssignments);
    localStorage.setItem("assignments", JSON.stringify(updatedAssignments));

    alert("Assignment Submitted Successfully!");
  };

  /* ================= UI ================= */

  return (
    <div className="portal-bg">

      {/* HEADER */}
      <div className="header" style={{ position: "relative" }}>
        <h1>EduNexis Student Portal</h1>
        <p>Welcome! access progress, assignments, and tests.</p>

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
          <button onClick={()=>setActiveTab("home")}>Home</button>
          <button onClick={()=>setActiveTab("courses")}>Courses</button>
          <button onClick={()=>setActiveTab("tests")}>Tests</button>
          <button onClick={()=>setActiveTab("submissions")}>My Submissions</button>
        </div>

        {/* HOME */}
        {activeTab==="home" && (
          <>
            <h2>
              Student ID: {JSON.parse(localStorage.getItem("currentUser"))?.id || ""}
            </h2>

            <div className="notepad-box">
              <h3>Scratch Notepad</h3>
              <textarea
                value={note}
                onChange={(e)=>setNote(e.target.value)}
                placeholder="Practice here..."
              />
              <div className="notepad-buttons">
                <button onClick={()=>localStorage.setItem("note",note)}>Save</button>
                <button onClick={()=>setNote(localStorage.getItem("note")||"")}>Load</button>
              </div>
            </div>
          </>
        )}

        {/* COURSES */}
        {activeTab==="courses" &&
          Object.keys(subjects).map(sub=>(
            <div key={sub} className="course-card">
              <h3>{sub}</h3>

              <div style={{height:"8px",background:"#ddd",borderRadius:"10px"}}>
                <div style={{
                  width:`${subjects[sub].progress}%`,
                  height:"100%",
                  background:"linear-gradient(to right,#43cea2,#f093fb)",
                  borderRadius:"10px"
                }}></div>
              </div>

              <p>Progress: {subjects[sub].progress}%</p>

              <ul>
                {subjects[sub].topics.map((t,i)=><li key={i}>{t}</li>)}
              </ul>

              <button onClick={()=>submitAssignment(sub)}>Submit Assignment</button>
              <button onClick={()=>startQuiz(sub)}>Attempt Quiz</button>
            </div>
          ))
        }

        {/* TESTS */}
        {activeTab==="tests" && (
          <>
            {Object.keys(facultyAssignedTests).length === 0 && quizResults.length === 0 ? (
              <p>No Test Assigned</p>
            ) : (
              <>
                <h3>Faculty Assigned Tests</h3>
                {Object.keys(facultyAssignedTests).length === 0 ? (
                  <p>None</p>
                ) : (
                  Object.keys(facultyAssignedTests).map(sub => (
                    facultyAssignedTests[sub].map((test,i)=>(
                      <div key={i}>
                        {sub} - {test}
                      </div>
                    ))
                  ))
                )}

                <h3 style={{ marginTop: "20px" }}>Self-Attempted Results</h3>
                {quizResults.length === 0 ? (
                  <p>None</p>
                ) : (
                  quizResults.map((r,i)=>(
                    <div key={i}>
                      {r.subject} - {r.score}/20 ({r.score/2} correct)
                    </div>
                  ))
                )}
              </>
            )}
          </>
        )}

        {/* SUBMISSIONS */}
        {activeTab==="submissions" && (
          <>
            <h3>Submitted Records</h3>

            {submittedAssignments.length===0 && quizResults.length===0 ? (
              <p>No Submissions Yet</p>
            ) : (
              <>
                {submittedAssignments.map((a,i)=>(
                  <div key={i}>
                    Assignment - {a.subject}
                    <br/>
                    <small>{a.date}</small>
                  </div>
                ))}

                {quizResults.map((t,i)=>(
                  <div key={i}>
                    Test - {t.subject} : {t.score}/20
                    <br/>
                    <small>{t.date}</small>
                  </div>
                ))}
              </>
            )}
          </>
        )}

      </div>

      {/* QUIZ MODAL */}
      {showQuiz && (
        <div className="quiz-modal">
          <div className="quiz-card">
            <h3>{currentSubject} Quiz</h3>
            <p>Time Left: {timeLeft}s</p>

            <p>Q{currentQ+1}. {quizQuestions[currentQ]?.q}</p>

            {quizQuestions[currentQ]?.o.map((opt,i)=>(
              <div key={i}>
                <input
                  type="radio"
                  checked={answers[currentQ]===i}
                  onChange={()=>{
                    const newAns=[...answers];
                    newAns[currentQ]=i;
                    setAnswers(newAns);
                  }}
                />
                {opt}
              </div>
            ))}

            <button onClick={()=>setCurrentQ(currentQ-1)} disabled={currentQ===0}>
              Previous
            </button>

            <button onClick={()=>setCurrentQ(currentQ+1)} disabled={currentQ===9}>
              Next
            </button>

            <button onClick={submitQuiz}>Submit Quiz</button>
          </div>
        </div>
      )}

      {/* RESULT */}
      {showResult && (
        <div className="quiz-modal">
          <div className="quiz-card">
            <h2>Result</h2>
            <h3>{score}/20</h3>
            <p>Correct Answers: {score / 2}</p>
            <button onClick={()=>setShowResult(false)}>Close</button>
          </div>
        </div>
      )}

    </div>
  );
}

export default StudentPortal;