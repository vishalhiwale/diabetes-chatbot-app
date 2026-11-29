import { useRef, useState, useEffect } from "react";
import { API_BASE_URL } from "../../config";

function Sidebar({ sessions, setSessions, activeSession, setActiveSession, createSession, deleteSession }) {

  const [confirmId, setConfirmId] = useState(null);
  const [editingId, setEditingId] = useState(null);
  const [newTitle, setNewTitle] = useState("");
  const inputRef = useRef({});
  
  useEffect(() => {
    if(editingId && inputRef.current){
      inputRef.current.focus();
      inputRef.current.select();
    }
  }, [editingId]);

    const handleRename = async (sessionId) => {
      const res = await fetch(
        `${API_BASE_URL}/api/chat/session/${sessionId}`,
        {
          method: "PUT",
          headers: {
            "Content-Type": "application/json"
          },
          body: JSON.stringify({ title: newTitle })
        }
      );
      if(!res.ok){
        const text = await res.text();
        console.error("Rename error: ", text);
        return;
      }

      const updated = await res.json();
      setSessions(prev =>
        prev.map(s =>
          s._id === sessionId ? updated : s
        )
      );
      setEditingId(null);
    };

  return (
    <div style={{ width: "250px", borderRight: "1px solid #ccc", padding: "10px" }}>

      {/* create new chat session */}
      <button onClick={() => {
        // console.log("create button clicked")
        createSession();
        }}>+ New Chat</button>

      <div style={{ marginTop: "20px" }}>
        {/* map chat sessions */}
        {sessions
            .filter(session => session && session._id)
            .map((session) => (

          <div
              key={session._id}
              style={{
                display: "flex",
                justifyContent: "space-between",
                alignItems: "center",
                padding: "10px",
                cursor: "pointer",
                borderBottom: "1px solid #eee",
                background:
                  activeSession === session._id ? "#e6f3ff" : "transparent",
                fontWeight:
                  activeSession === session._id ? "bold" : "normal"
              }}
            >
            {/* Chat title */}
            {/* <span 
            onClick={() => {
              // console.log("Clicked: ", session._id)
              if(activeSession === session._id){
                setActiveSession(null);
              }
              else{
                setActiveSession(session._id);
              }
            }}

            style={{
              cursor: "pointer",
              flex: 1
            }}
            >
              {session.title}
            </span> */}

            {editingId === session._id ? (
              <input
                ref={(el) => {
                  if(el && editingId === session._id){
                    el.focus();
                    el.select(); // to select all the text
                  }
                }}
                value={newTitle}
                onChange={(e) => setNewTitle(e.target.value)}
                onClick={(e) => e.stopPropagation()}
                onKeyDown={async (e) => {
                  if (e.key === "Enter") {
                    await handleRename(session._id);
                  }
                  if(e.key === "Escape"){
                    setEditingId(null);
                  }
                }}
                style={{ flex: 1 }}
              />
            ) : (
              <span
                onClick={() => {
                  if (activeSession === session._id) {
                    setActiveSession(null);
                  } else {
                    setActiveSession(session._id);
                  }
                }}
                style={{ flex: 1, cursor: "pointer" }}
              >
                {session.title}
              </span>
            )}

            {/* Rename icon */}
            <button
              onClick={(e) => {
                e.stopPropagation();
                setEditingId(session._id);
                setNewTitle(session.title || "");
              }}
              style={{
                background: "none",
                border: "none",
                cursor: "pointer",
                marginLeft: "5px"
              }}
            >
              ✏️
            </button>
            
            {/* Delete icon */}
            <button
              onClick={(e) => {
                e.stopPropagation();
                setConfirmId(session._id)
              }}
              style={{
                background: "none",
                border: "none",
                cursor: "pointer",
                marginLeft: "10px",
                fontSize: "16px"
              }}
            >
              🗑
            </button>

            {/* Confirmation popup */}
            {confirmId === session._id && (
              <div
                style={{
                  position: "absolute",
                  background: "white",
                  border: "1px solid #ccc",
                  padding: "10px",
                  borderRadius: "6px"
                }}
              >
                <p style={{ margin: "0 0 10px 0" }}>
                  Delete this chat?
                </p>

                <button
                  onClick={() => {
                    deleteSession(session._id);
                    setConfirmId(null);
                  }}
                >
                  Delete
                </button>

                <button
                  onClick={() => setConfirmId(null)}
                  style={{ marginLeft: "5px" }}
                >
                  Cancel
                </button>

              </div>
            )}

          </div>

        ))}

      </div>

    </div>
  );
}

export default Sidebar;