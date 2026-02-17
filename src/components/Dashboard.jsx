import { useEffect, useState, useRef } from "react";
import "../styles/attendance.css";
import thumbnail from "../assets/thumbnail.jpeg";

export default function Dashboard() {

  const [clock, setClock] = useState("");
  const [status, setStatus] = useState("Not Started");
  const [statusClass, setStatusClass] = useState("");
  const videoRef = useRef(null);

  const SESSION_START_HOUR = 15;
  const SESSION_END_HOUR = 16;

  const FULL_ATTENDANCE_LIMIT = 10;
  const HALF_ATTENDANCE_LIMIT = 30;

  function getTodayKey() {
    const now = new Date();
    return `${now.getFullYear()}-${now.getMonth()+1}-${now.getDate()}`;
  }

  function applyStatus(type, minute = null) {

    if (type === "full") {
      setStatus(`✅ Present (Joined at ${minute} min)`);
      setStatusClass("status-full");
    }

    if (type === "half") {
      setStatus(`⚠️ Half Attendance (Joined at ${minute} min)`);
      setStatusClass("status-half");
    }

    if (type === "absent") {
      setStatus(`❌ Absent (Too Late - ${minute} min)`);
      setStatusClass("status-absent");
    }

    if (type === "locked") {
      setStatus(`🔒 Access Only ${SESSION_START_HOUR}:00–${SESSION_END_HOUR}:00`);
      setStatusClass("status-locked");
    }

    if (type === "live") {
      setStatus("▶ Session Live — Click To Join");
      setStatusClass("");
    }

    if (type === "closed") {
      setStatus("❌ Session Closed For Today");
      setStatusClass("status-absent");
    }
  }

  function evaluateSessionState() {
    const todayKey = getTodayKey();
    const saved = localStorage.getItem(todayKey);

    if (saved) {
      const data = JSON.parse(saved);
      applyStatus(data.type, data.minute);
      return;
    }

    const now = new Date();
    const hour = now.getHours();

    if (hour < SESSION_START_HOUR) {
      applyStatus("locked");
    } else if (hour >= SESSION_START_HOUR && hour < SESSION_END_HOUR) {
      applyStatus("live");
    } else {
      applyStatus("closed");
    }
  }

  function loadVideo() {
    videoRef.current.innerHTML = `
      <iframe width="100%" height="100%"
        src="https://www.youtube.com/embed/videoseries?list=PLgUwDviBIf0oF6QL8m22w1hIDC1vJ_BHz&autoplay=1"
        frameborder="0"
        allow="autoplay; encrypted-media"
        allowfullscreen>
      </iframe>
    `;
  }

  function handleVideoClick() {

    const now = new Date();
    const hour = now.getHours();
    const minute = now.getMinutes();

    if (hour < SESSION_START_HOUR || hour >= SESSION_END_HOUR) {
      applyStatus("locked");
      return;
    }

    const todayKey = getTodayKey();
    const saved = localStorage.getItem(todayKey);

    if (saved) {
      loadVideo();
      return;
    }

    let type;

    if (minute <= FULL_ATTENDANCE_LIMIT) type = "full";
    else if (minute <= HALF_ATTENDANCE_LIMIT) type = "half";
    else type = "absent";

    localStorage.setItem(todayKey, JSON.stringify({ type, minute }));
    applyStatus(type, minute);
    loadVideo();
  }

  useEffect(() => {

    const timer = setInterval(() => {
      setClock(new Date().toLocaleTimeString());
    }, 1000);

    evaluateSessionState();

    return () => clearInterval(timer);

  }, []);

  return (
    <div className="container">

      <div className="top-bar">
        <button className="attendance-btn">Mark My Attendance</button>
        <div className="timer">{clock}</div>
      </div>

      <div className="grid-layout">

        <div className="left-section">

          <div className="card video-card" onClick={handleVideoClick}>
            <div className="video-wrapper" ref={videoRef}>
              <img src={thumbnail} className="thumbnail" />
              <div className="overlay">
                <div className="play-btn">▶</div>
                <span className="video-time">45:00</span>
              </div>
            </div>
          </div>

          <div className="card course-info">
            <h3>Mastering React Hooks</h3>
            <p>Advanced patterns, performance optimization, and custom hooks.</p>
            <button className="primary-btn">Continue →</button>
          </div>

          <div className="card task-card">
            <div>
              <h4>Today's Task</h4>
              <h2>Build a Weather App</h2>
              <p>Integrate OpenWeather API.</p>
              <small>Due: 6:00 PM Today</small>
            </div>
            <span className="status">IN PROGRESS</span>
          </div>

        </div>

        <div className="right-section">

          <div className="card progress-card">
            <h3>Learning Progress</h3>
            <div className="circle"><span>65%</span></div>
            <p>Course Completion - Javascript Loops</p>
          </div>

          <div className="card deadline-card">
            <h3>Upcoming Deadlines</h3>
            <ul>
              <li>Project 1 - Due Today</li>
              <li>Project 3 - Due May 23</li>
              <li>Project 2 - Due June 12</li>
            </ul>
          </div>

          <div className="card attendance-status">
            <h4>Session Status</h4>
            <p className={statusClass}>{status}</p>
          </div>

          <div className="card performance-card">
            <h3>Average Grade</h3>
            <div className="circle purple"><span>62%</span></div>
            <button className="primary-btn">Increase the Performance</button>
          </div>

        </div>

      </div>
    </div>
  );
}
