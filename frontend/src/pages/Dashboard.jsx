import Navbar from "../components/Navbar";
import Sidebar from "../components/Sidebar";
import ChatWindow from "../components/ChatWindow";
import { useState, useEffect } from "react";
import { API_BASE_URL } from "../../config";

function Dashboard() {

  const [sessions, setSessions] = useState([]);
  const [activeSession, setActiveSession] = useState(null);

  useEffect(() => {

    const fetchSessions = async () => {

      const userId = localStorage.getItem("userId");

      const res = await fetch(
        `${API_BASE_URL}/api/chat/sessions/${userId}`
      );

      const data = await res.json();

      setSessions(data);
      setActiveSession(null);

      // if (data.length > 0) {
      //   setActiveSession(data[0]._id);
      // }

    };

    fetchSessions();

  }, []);

  const createSession = async (firstMessage = null) => {

    const userId = localStorage.getItem("userId");

    const res = await fetch(`${API_BASE_URL}/api/chat/session`, {
      method: "POST",
      headers: {
        "Content-Type": "application/json"
      },
      body: JSON.stringify({
         userId,
         message: typeof firstMessage === "string" ? firstMessage : null
      })
    });

    const data = await res.json();

    setSessions(prev => [data, ...prev]);
    setActiveSession(data._id);
    return data._id;
  };

  // const deleteSession = async (sessionId) => {

  //   await fetch(`http://localhost:5000/api/chat/session/${sessionId}`, {
  //     method: "DELETE"
  //   });

  //   // setSessions(prev => prev.filter(s => s._id !== sessionId));
  //   const updatedSessions = sessions.filter(s => s._id !== sessionId);
  //   setSessions(updatedSessions);
  //   if (activeSession === sessionId) {
  //     setActiveSession(updatedSessions.length > 0 ? updatedSessions[0]?._id : null);
  //   }

  // };
  const deleteSession = async (sessionId) => {
    await fetch(`${API_BASE_URL}/api/chat/session/${sessionId}`, {
      method: "DELETE"
    });

    setSessions(prev => {
      const updated = prev.filter(s => s._id !== sessionId);

      if (activeSession === sessionId) {
        setActiveSession(updated.length > 0 ? updated[0]._id : null);
      }

      return updated;
    });

  };

  return (
    <div style={{ display: "flex", height: "100vh" }}>

      <Sidebar
        sessions={sessions}
        setSessions={setSessions}
        activeSession={activeSession}
        setActiveSession={setActiveSession}
        createSession={createSession}
        deleteSession={deleteSession}
      />

      <div style={{ flex: 1 }}>
        <Navbar />
        <ChatWindow
          key={activeSession || "new"}
          sessionId={activeSession}
          createSession={createSession}
        />
      </div>

    </div>
  );
}

export default Dashboard;