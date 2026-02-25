import React, { useState, useEffect, useCallback } from "react";
import "../App.css";

const safeParse = (str, fallback) => {
  try { return JSON.parse(str); } catch { return fallback; }
};

function StudentPortal({ setRole }) {

  const [activeTab, setActiveTab] = useState("home");
  const [note, setNote] = useState("");
  const [announcements, setAnnouncements] = useState([]);

  const [currentSubject, setCurrentSubject] = useState(null);
  const [quizQuestions, setQuizQuestions] = useState([]);
  const [answers, setAnswers] = useState([]);
  const [currentQ, setCurrentQ] = useState(0);
  const [timeLeft, setTimeLeft] = useState(60);

  const [showQuiz, setShowQuiz] = useState(false);
  const [showResult, setShowResult] = useState(false);
  const [score, setScore] = useState(0);

  const [submittedAssignments, setSubmittedAssignments] = useState([]);
  const [pendingSubject, setPendingSubject] = useState(null);
  const fileInputRef = React.useRef(null);
  const [quizResults, setQuizResults] = useState([]);
  const [facultyAssignedTests, setFacultyAssignedTests] = useState({});
  const [approvedCourses, setApprovedCourses] = useState([]);

  /* ================= LOAD STORAGE ================= */

  useEffect(() => {
    const storedAssignments = safeParse(localStorage.getItem("assignments"), []) || [];
    const storedResults = safeParse(localStorage.getItem("quizResults"), []) || [];
    const storedFacultyTests = safeParse(localStorage.getItem("facultyAssignedTests"), {}) || {};
    const savedNote = localStorage.getItem("note") || "";
    const allCourses = safeParse(localStorage.getItem("courses"), []) || [];
    const approved = allCourses.filter(c=>c.status === "approved");

    setSubmittedAssignments(storedAssignments);
    setQuizResults(storedResults);
    setFacultyAssignedTests(storedFacultyTests);
    setNote(savedNote);
    setApprovedCourses(approved);

    // migrate old single-string key if necessary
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
    ],
    OS: [
      { q: "What does CPU scheduling determine?", o: ["Disk access","Process execution order","Memory size","I/O speed"], a: 1 },
      { q: "Deadlock occurs when?", o: ["No resources","Circular wait","High CPU usage","Low memory"], a: 1 },
      { q: "Paging is related to?", o: ["Network","Memory","CPU","Storage"], a: 1 },
      { q: "Semaphore is used for?", o: ["Sorting","Concurrency control","Graphic rendering","File I/O"], a: 1 },
      { q: "An interrupt is?", o: ["A process","A signal","A thread","A file"], a: 1 },
      { q: "Virtual memory uses?", o: ["Disk","Cache","Registers","GPU"], a: 0 },
      { q: "A kernel is part of?", o: ["Hardware","Operating system","Application","Compiler"], a: 1 },
      { q: "Context switch involves?", o: ["Thread creation","Saving state","Disk write","User login"], a: 1 },
      { q: "File system manages?", o: ["Processes","Files","Variables","Threads"], a: 1 },
      { q: "Multithreading improves?", o: ["Security","Performance","Design","Size"], a: 1 }
    ],
    CN: [
      { q: "TCP operates at which layer?", o: ["Network","Transport","Data Link","Physical"], a: 1 },
      { q: "OSI layer for routing?", o: ["Application","Network","Session","Presentation"], a: 1 },
      { q: "IP address is?", o: ["Physical","Logical","Transport","Session"], a: 1 },
      { q: "DNS resolves?", o: ["MAC to IP","IP to domain","Port to protocol","User to password"], a: 1 },
      { q: "HTTP uses port?", o: ["20","80","443","21"], a: 1 },
      { q: "A router works at layer?", o: ["Physical","Data Link","Network","Transport"], a: 2 },
      { q: "Packet switching is used in?", o: ["Circuit networks","Packet networks","Both","None"], a: 1 },
      { q: "Bandwidth measures?", o: ["Delay","Throughput","Error rate","Distance"], a: 1 },
      { q: "LAN stands for?", o: ["Large Area Network","Local Area Network","Logical Area Network","Link Access Network"], a: 1 },
      { q: "MAC address is assigned by?", o: ["User","Router","Manufacturer","ISP"], a: 2 }
    ],
    AIML: [
      { q: "Regression predicts?", o: ["Categories","Numbers","Images","Text"], a: 1 },
      { q: "A neural network layer is?", o: ["Neuron","Weight","Activation","All"], a: 3 },
      { q: "Overfitting means?", o: ["Model too simple","Model too complex","Good generalization","Low loss"], a: 1 },
      { q: "Gradient descent minimizes?", o: ["Accuracy","Loss","Features","Data"], a: 1 },
      { q: "ReLU is a type of?", o: ["Cost","Optimizer","Activation","Layer"], a: 2 },
      { q: "Supervised learning requires?", o: ["Labeled data","Unlabeled data","Both","No data"], a: 0 },
      { q: "Clustering is?", o: ["Regression","Classification","Unsupervised","Reinforcement"], a: 2 },
      { q: "SVM stands for?", o: ["Support Vector Machine","Simple Variance Model","Sequential Value Map","Structured Vector Method"], a: 0 },
      { q: "Epoch is?", o: ["One pass over data","One neuron","One layer","One weight"], a: 0 },
      { q: "Backpropagation updates?", o: ["Weights","Biases","Data","Features"], a: 0 }
    ],
    LLM: [
      { q: "Transformers were introduced by?", o: ["Google","OpenAI","Facebook","Stanford"], a: 0 },
      { q: "Attention mechanism computes?", o: ["Loss","Similarity","Gradient","Probability"], a: 1 },
      { q: "Tokenization splits text into?", o: ["Sentences","Words/subwords","Bytes","Characters"], a: 1 },
      { q: "Decoder-only models generate?", o: ["Embeddings","Text","Images","Audio"], a: 1 },
      { q: "Pretraining uses?", o: ["Labeled data","Unlabeled data","Reinforcement","None"], a: 1 },
      { q: "Fine‑tuning adjusts?", o: ["Model architecture","Model weights","Dataset","Loss"], a: 1 },
      { q: "GPT stands for?", o: ["Generalized Pretrained Transformer","Generative Pre‑trained Transformer","Graph‑Parallel Transformer","Gradient‑Programming Tool"], a: 1 },
      { q: "Prompt engineering crafts?", o: ["Datasets","Inputs","Outputs","Models"], a: 1 },
      { q: "LLMs often use?", o: ["CNNs","RNNs","Transformers","SVMs"], a: 2 },
      { q: "Inference happens during?", o: ["Training","Deployment","Validation","Preprocessing"], a: 1 }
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

  const handleAssignmentClick = (subject) => {
    setPendingSubject(subject);
    // trigger hidden file input
    if (fileInputRef.current) fileInputRef.current.click();
  };

  const submitAssignment = (file) => {
    const newAssignment = {
      subject: pendingSubject,
      date: new Date().toLocaleString(),
      fileName: file.name
    };

    const updatedAssignments = [...submittedAssignments, newAssignment];

    setSubmittedAssignments(updatedAssignments);
    localStorage.setItem("assignments", JSON.stringify(updatedAssignments));

    alert(`Assignment '${file.name}' submitted for ${pendingSubject}!`);
  };

  /* ================= UI ================= */

  return (
    <div className="portal-bg">
      {/* hidden file chooser for assignments */}
      <input
        type="file"
        ref={fileInputRef}
        style={{ display: "none" }}
        onChange={e => {
          if (e.target.files[0]) submitAssignment(e.target.files[0]);
          e.target.value = ""; // reset so same file can be chosen again
        }}
      />

      {/* HEADER */}
      <div className="header" style={{ position: "relative" }}>
        <h1>EduNexis Student Portal</h1>
        <p>Welcome! access progress, assignments, and tests.</p>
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
          <button onClick={()=>setActiveTab("home")}>Home</button>
          <button onClick={()=>setActiveTab("courses")}>Courses</button>
          <button onClick={()=>setActiveTab("tests")}>Tests</button>
          <button onClick={()=>setActiveTab("submissions")}>My Submissions</button>
        </div>

        {/* HOME */}
        {activeTab==="home" && (
          <>
            <h2>
              Student ID: {safeParse(localStorage.getItem("currentUser"), {})?.id || ""}
            </h2>
            <p>Total Assigned Tests: {Object.values(facultyAssignedTests).flat().length}</p>
            <p>Total Assignments Submitted: {submittedAssignments.length}</p>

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
          <>
            {/* approved courses from creators */}
            {approvedCourses.length>0 && (
              <>
                <h3>Approved Courses</h3>
                {approvedCourses.map((c,i)=>(
                  <div key={i} className="course-card">
                    <h3>{c.title}</h3>
                    <p>{c.desc}</p>
                    <button className="small-action" onClick={()=>submitAssignment(c.title)}>Submit Assignment</button>
                    <button className="small-action" onClick={()=>startQuiz(c.title)}>Attempt Quiz</button>
                  </div>
                ))}
              </>
            )}
            {/* built-in subjects */}
            {Object.keys(subjects).map(sub=>(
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

              <button className="small-action" onClick={()=>handleAssignmentClick(sub)}>Submit Assignment</button>
              <button className="small-action" onClick={()=>startQuiz(sub)}>Attempt Quiz</button>
            </div>
          ))}
          </>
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
                    {a.fileName && (<><br/><small>File: {a.fileName}</small></>)}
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