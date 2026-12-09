import { useState } from "react";
import {
  Compass, FileText, Target, BriefcaseBusiness, MessageSquareText,
  Route, LayoutDashboard, Sparkles, Upload, ArrowRight, LoaderCircle,
  CheckCircle2, AlertCircle, Menu, X, GraduationCap, ShieldCheck
} from "lucide-react";

const API = import.meta.env.VITE_API_URL || "http://localhost:8000";

const navItems = [
  ["dashboard", "Dashboard", LayoutDashboard],
  ["resume", "Resume Analyzer", FileText],
  ["match", "Job Matcher", Target],
  ["interview", "Interview Prep", MessageSquareText],
  ["roadmap", "Career Roadmap", Route],
];

function App() {
  const [active, setActive] = useState("dashboard");
  const [mobileOpen, setMobileOpen] = useState(false);
  const [resumeText, setResumeText] = useState("");
  const [targetRole, setTargetRole] = useState("Data Analyst");
  const [file, setFile] = useState(null);
  const [result, setResult] = useState(null);
  const [matchResult, setMatchResult] = useState(null);
  const [interviewResult, setInterviewResult] = useState(null);
  const [roadmapResult, setRoadmapResult] = useState(null);
  const [jobDescription, setJobDescription] = useState("");
  const [skills, setSkills] = useState("Python, SQL, Excel, React, JavaScript");
  const [level, setLevel] = useState("Fresher");
  const [hours, setHours] = useState(6);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [notice, setNotice] = useState("");

  const request = async (path, body) => {
    setLoading(true); setError(""); setNotice("");
    try {
      const response = await fetch(`${API}${path}`, { method: "POST", body });
      const text = await response.text();
      let data = {};
      try { data = text ? JSON.parse(text) : {}; } catch {}
      if (!response.ok) throw new Error(data.detail || `Request failed (${response.status}).`);
      return data;
    } catch (e) {
      setError(e.message || "Could not connect to the API. Is the backend running?");
      return null;
    } finally { setLoading(false); }
  };

  const analyze = async (e) => {
    e.preventDefault();
    if (!file && resumeText.trim().length < 80) {
      setError("Upload a PDF or paste at least 80 characters of resume text."); return;
    }
    const body = new FormData();
    if (file) body.append("file", file);
    if (resumeText.trim()) body.append("resume_text", resumeText);
    body.append("target_role", targetRole);
    const data = await request("/api/analyze-resume", body);
    if (data) { setResult(data); setNotice("Resume analysis completed."); }
  };

  const matchJob = async (e) => {
    e.preventDefault();
    const body = new FormData();
    body.append("resume_text", resumeText);
    body.append("job_description", jobDescription);
    const data = await request("/api/job-match", body);
    if (data) { setMatchResult(data); setNotice("Job match analysis completed."); }
  };

  const prepareInterview = async (e) => {
    e.preventDefault();
    const body = new FormData();
    body.append("target_role", targetRole);
    body.append("experience_level", level);
    body.append("skills", skills);
    const data = await request("/api/interview", body);
    if (data) { setInterviewResult(data); setNotice("Interview questions generated."); }
  };

  const buildRoadmap = async (e) => {
    e.preventDefault();
    const body = new FormData();
    body.append("target_role", targetRole);
    body.append("current_skills", skills);
    body.append("weekly_hours", String(hours));
    const data = await request("/api/roadmap", body);
    if (data) { setRoadmapResult(data); setNotice("Your learning roadmap is ready."); }
  };

  const changePage = (page) => { setActive(page); setMobileOpen(false); setError(""); setNotice(""); };

  return (
    <div className="app-shell">
      <aside className={`sidebar ${mobileOpen ? "open" : ""}`}>
        <div className="brand">
          <div className="brand-icon"><Compass size={23}/></div>
          <div><strong>CareerPilot<span> AI</span></strong><small>YOUR CAREER COMPANION</small></div>
          <button className="close-menu" onClick={() => setMobileOpen(false)}><X/></button>
        </div>
        <div className="nav-label">WORKSPACE</div>
        <nav>{navItems.map(([id, label, Icon]) => (
          <button key={id} className={`nav-item ${active === id ? "active" : ""}`} onClick={() => changePage(id)}>
            <Icon size={18}/><span>{label}</span>{active === id && <span className="nav-dot"/>}
          </button>
        ))}</nav>
        <div className="sidebar-bottom">
          <div className="sidebar-tip"><Sparkles size={18}/><strong>Small steps, big careers.</strong><p>Build skills consistently and let AI help you plan your next move.</p></div>
          <div className="profile"><div className="avatar">CP</div><div><strong>Career Explorer</strong><small>Student workspace</small></div></div>
        </div>
      </aside>

      {mobileOpen && <div className="scrim" onClick={() => setMobileOpen(false)}/>}
      <main className="main">
        <header className="topbar">
          <button className="menu-button" onClick={() => setMobileOpen(true)}><Menu/></button>
          <div className="breadcrumb">Workspace <span>/</span> {navItems.find(x => x[0] === active)?.[1]}</div>
          <div className="top-right"><span className="status"><i/> AI SERVICES</span><div className="top-avatar">CP</div></div>
        </header>

        <div className="content">
          {error && <div className="alert error"><AlertCircle size={18}/>{error}<button onClick={() => setError("")}>×</button></div>}
          {notice && <div className="alert success"><CheckCircle2 size={18}/>{notice}<button onClick={() => setNotice("")}>×</button></div>}

          {active === "dashboard" && <Dashboard setActive={changePage} result={result}/>}
          {active === "resume" && <ResumePage file={file} setFile={setFile} resumeText={resumeText} setResumeText={setResumeText} targetRole={targetRole} setTargetRole={setTargetRole} analyze={analyze} result={result} loading={loading}/>}
          {active === "match" && <MatchPage resumeText={resumeText} setResumeText={setResumeText} jobDescription={jobDescription} setJobDescription={setJobDescription} matchJob={matchJob} result={matchResult} loading={loading}/>}
          {active === "interview" && <InterviewPage targetRole={targetRole} setTargetRole={setTargetRole} level={level} setLevel={setLevel} skills={skills} setSkills={setSkills} submit={prepareInterview} result={interviewResult} loading={loading}/>}
          {active === "roadmap" && <RoadmapPage targetRole={targetRole} setTargetRole={setTargetRole} skills={skills} setSkills={setSkills} hours={hours} setHours={setHours} submit={buildRoadmap} result={roadmapResult} loading={loading}/>}
          <footer>CareerPilot AI <span>·</span> Built for Build Your First AI App 2026 <span>·</span> AI suggestions should be reviewed before making career decisions.</footer>
        </div>
      </main>
    </div>
  );
}

function PageHeading({eyebrow, title, description}) {
  return <div className="page-heading"><div className="eyebrow">{eyebrow}</div><h1>{title}</h1><p>{description}</p></div>;
}
function LoadingButton({loading, children}) {
  return <button className="primary-btn" disabled={loading}>{loading ? <><LoaderCircle className="spin" size={17}/> Working...</> : <>{children}<ArrowRight size={17}/></>}</button>;
}
function Dashboard({setActive, result}) {
  return <>
    <div className="hero">
      <div className="hero-copy"><div className="hero-tag"><Sparkles size={14}/> AI-POWERED CAREER DEVELOPMENT</div>
        <h1>Navigate your career.<br/><em>Own your future.</em></h1>
        <p>Your skills have a story. Discover your strengths, close skill gaps and prepare for the opportunities ahead.</p>
        <button className="hero-btn" onClick={() => setActive("resume")}>Analyze my resume <ArrowRight size={17}/></button>
      </div>
      <div className="hero-art"><div className="orbit orbit-one"/><div className="orbit orbit-two"/><div className="hero-core"><GraduationCap size={48}/></div><div className="float-card float-a"><Sparkles size={16}/> Your next step</div><div className="float-card float-b"><Target size={16}/> Career clarity</div></div>
    </div>
    <div className="section-title"><div><span className="eyebrow">YOUR TOOLKIT</span><h2>Build your career, one step at a time</h2></div><span className="muted">4 AI tools</span></div>
    <div className="tool-grid">
      <ToolCard icon={FileText} number="01" title="Resume Analyzer" text="Get an AI review of your resume, strengths and improvement areas." onClick={() => setActive("resume")} color="mint"/>
      <ToolCard icon={Target} number="02" title="Job Matcher" text="Compare your experience with a job description and identify gaps." onClick={() => setActive("match")} color="peach"/>
      <ToolCard icon={MessageSquareText} number="03" title="Interview Prep" text="Practice role-specific questions with sample answers and tips." onClick={() => setActive("interview")} color="lavender"/>
      <ToolCard icon={Route} number="04" title="Career Roadmap" text="Turn your career goal into a practical week-by-week learning plan." onClick={() => setActive("roadmap")} color="yellow"/>
    </div>
    <div className="bottom-note"><ShieldCheck size={20}/><div><strong>Your information matters</strong><p>Resume files are processed in memory and are not saved by this starter application. Avoid uploading sensitive personal information.</p></div></div>
    {result && <div className="result-panel"><h2>Latest resume score</h2><Score score={result.overall_score}/><p>{result.summary}</p></div>}
  </>;
}
function ToolCard({icon: Icon, number, title, text, onClick, color}) {
  return <button className="tool-card" onClick={onClick}><div className={`tool-icon ${color}`}><Icon size={22}/></div><span className="tool-number">{number}</span><h3>{title}</h3><p>{text}</p><span className="card-link">Open tool <ArrowRight size={15}/></span></button>;
}
function ResumePage({file,setFile,resumeText,setResumeText,targetRole,setTargetRole,analyze,result,loading}) {
  return <><PageHeading eyebrow="CAREER TOOL 01" title="Resume Analyzer" description="Get clear, actionable feedback on your resume and understand how to strengthen your profile."/>
    <div className="two-col"><form className="panel form-panel" onSubmit={analyze}><div className="panel-title"><FileText/><div><h2>Upload your resume</h2><p>PDF format · Maximum 5 MB</p></div></div>
      <label className="upload-zone"><Upload size={25}/><strong>{file ? file.name : "Choose a PDF resume"}</strong><span>Click to browse your device</span><input type="file" accept="application/pdf,.pdf" onChange={e => setFile(e.target.files?.[0] || null)}/></label>
      <div className="or-divider"><span>OR PASTE RESUME TEXT</span></div>
      <textarea rows="8" value={resumeText} onChange={e => setResumeText(e.target.value)} placeholder="Paste your resume text here. Include education, skills, projects and experience..."/>
      <label className="field-label">Target role</label><input value={targetRole} onChange={e => setTargetRole(e.target.value)} placeholder="e.g. Data Analyst"/>
      <LoadingButton loading={loading}>Analyze resume</LoadingButton>
    </form>
    <div className="panel side-info"><div className="side-illustration"><Sparkles size={32}/></div><h2>What you'll discover</h2><ul className="check-list"><li><CheckCircle2/> Overall resume score</li><li><CheckCircle2/> Your strongest skills</li><li><CheckCircle2/> Missing or underrepresented skills</li><li><CheckCircle2/> Section-by-section feedback</li><li><CheckCircle2/> Roles aligned with your profile</li></ul><p className="hint">Tip: Include measurable project outcomes and specific tools you've used for more useful feedback.</p></div></div>
    {result && <ResumeResults data={result}/>}
  </>;
}
function Score({score}) { return <div className="score-circle"><strong>{score ?? "—"}</strong><span>/ 100</span></div>; }
function ResumeResults({data}) {
  return <div className="results"><div className="result-header"><div><span className="eyebrow">AI ANALYSIS</span><h2>Your resume report</h2></div><Score score={data.overall_score}/></div><p className="result-summary">{data.summary}</p>
    <div className="result-grid"><ResultList title="Strengths" items={data.strengths} positive/><ResultList title="Areas to improve" items={data.improvements}/><ResultList title="Detected skills" items={data.detected_skills} tags/><ResultList title="Skills to develop" items={data.missing_skills} tags/></div>
    {data.sections?.length > 0 && <div className="result-block"><h3>Section feedback</h3>{data.sections.map((s,i)=><div className="section-feedback" key={i}><div><strong>{s.name}</strong><span>{s.score}/100</span></div><div className="bar"><i style={{width:`${s.score}%`}}/></div><p>{s.feedback}</p></div>)}</div>}
    {data.recommended_roles?.length > 0 && <div className="result-block"><h3>Suggested career roles</h3><div className="role-grid">{data.recommended_roles.map((r,i)=><div className="role-card" key={i}><strong>{r.title}</strong><b>{r.match}% match</b><p>{r.reason}</p></div>)}</div></div>}
    <ResultList title="Your next steps" items={data.next_steps}/>
  </div>;
}
function ResultList({title,items=[],positive=false,tags=false}) {
  return <div className="result-block"><h3>{title}</h3>{tags ? <div className="tag-list">{items?.length ? items.map((x,i)=><span key={i}>{x}</span>) : <small>None returned</small>}</div> : <ul className="plain-list">{items?.length ? items.map((x,i)=><li key={i}><i className={positive?"positive-dot":""}/>{x}</li>) : <li>No items returned.</li>}</ul>}</div>;
}
function MatchPage({resumeText,setResumeText,jobDescription,setJobDescription,matchJob,result,loading}) {
  return <><PageHeading eyebrow="CAREER TOOL 02" title="Job Description Matcher" description="Understand how closely your current profile aligns with a role and what you can improve."/>
    <form className="panel form-panel" onSubmit={matchJob}><div className="two-col"><div><label className="field-label">Your resume text</label><textarea rows="13" value={resumeText} onChange={e=>setResumeText(e.target.value)} placeholder="Paste your resume text (at least 80 characters)..."/></div><div><label className="field-label">Job description</label><textarea rows="13" value={jobDescription} onChange={e=>setJobDescription(e.target.value)} placeholder="Paste the job description and required skills (at least 40 characters)..."/></div></div><LoadingButton loading={loading}>Compare my profile</LoadingButton></form>
    {result && <div className="results"><div className="result-header"><div><span className="eyebrow">MATCH REPORT</span><h2>Your role compatibility</h2></div><Score score={result.match_score}/></div><p className="result-summary">{result.verdict}</p><div className="result-grid"><ResultList title="Matching skills" items={result.matching_skills} tags/><ResultList title="Skills to develop" items={result.missing_skills} tags/><ResultList title="Relevant resume evidence" items={result.evidence} positive/><ResultList title="Recommendations" items={result.recommendations}/></div></div>}
  </>;
}
function InterviewPage({targetRole,setTargetRole,level,setLevel,skills,setSkills,submit,result,loading}) {
  return <><PageHeading eyebrow="CAREER TOOL 03" title="Interview Preparation" description="Practice with role-specific questions, example answers and tips to help you prepare with confidence."/>
    <form className="panel form-panel compact-form" onSubmit={submit}><label className="field-label">Target role</label><input value={targetRole} onChange={e=>setTargetRole(e.target.value)}/><label className="field-label">Experience level</label><select value={level} onChange={e=>setLevel(e.target.value)}><option>Fresher</option><option>Internship applicant</option><option>0-2 years</option><option>2-5 years</option></select><label className="field-label">Your skills</label><textarea rows="3" value={skills} onChange={e=>setSkills(e.target.value)}/><LoadingButton loading={loading}>Generate interview questions</LoadingButton></form>
    {result && <div className="results"><span className="eyebrow">YOUR PRACTICE SET</span><h2>{result.role || targetRole} interview questions</h2><div className="question-list">{result.questions?.map((q,i)=><details className="question" key={i}><summary><span className="question-num">{String(i+1).padStart(2,"0")}</span><span>{q.question}<small>{q.type}</small></span></summary><div className="answer"><strong>Sample answer framework</strong><p>{q.sample_answer}</p><strong>Interview tip</strong><p>{q.tip}</p></div></details>)}</div></div>}
  </>;
}
function RoadmapPage({targetRole,setTargetRole,skills,setSkills,hours,setHours,submit,result,loading}) {
  return <><PageHeading eyebrow="CAREER TOOL 04" title="Your Career Roadmap" description="Turn your career goal into a structured learning journey with weekly practice and portfolio milestones."/>
    <form className="panel form-panel compact-form" onSubmit={submit}><label className="field-label">Career goal</label><input value={targetRole} onChange={e=>setTargetRole(e.target.value)}/><label className="field-label">Current skills</label><textarea rows="3" value={skills} onChange={e=>setSkills(e.target.value)}/><label className="field-label">Available study hours per week: {hours}</label><input type="range" min="1" max="20" value={hours} onChange={e=>setHours(Number(e.target.value))}/><LoadingButton loading={loading}>Create my roadmap</LoadingButton></form>
    {result && <div className="results"><span className="eyebrow">YOUR ACTION PLAN</span><h2>{result.goal}</h2><p className="muted">Suggested duration: {result.duration}</p><div className="timeline">{result.weeks?.map((w,i)=><div className="timeline-item" key={i}><div className="timeline-marker">{i+1}</div><div className="timeline-content"><span className="eyebrow">{w.week}</span><h3>{w.focus}</h3><ul className="plain-list">{w.topics?.map((t,j)=><li key={j}><i/>{t}</li>)}</ul><p><strong>Practice:</strong> {w.practice_task}</p><p><strong>Deliverable:</strong> {w.deliverable}</p></div></div>)}</div><div className="result-grid"><ResultList title="Portfolio projects" items={result.portfolio_projects}/><ResultList title="Success tips" items={result.success_tips}/></div></div>}
  </>;
}

export default App;
