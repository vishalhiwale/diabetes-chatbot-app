import { useEffect, useState, useRef } from "react";
import { API_BASE_URL, RAG_API_URL } from "../../config";

function ChatWindow( { sessionId, createSession }  ) {

  const [message, setMessage] = useState("");
  const [messages, setMessages] = useState([]);
  const [userProfile, setUserProfile] = useState(null);
  const [loading, setLoading] = useState(false);
  const bottomRef = useRef(null);
  // const [sessionId, setSessionId] = useState(null);

  useEffect(() => {

    const fetchProfile = async () => {

      const userId = localStorage.getItem("userId");

      if(!userId){
        console.log("User ID missing");
        return;
      }
      try{
        
        const res = await fetch(`${API_BASE_URL}/api/users/${userId}`);
        const data = await res.json();

        // console.log("Fetched profile :", data);

        setUserProfile(data);
      }catch (error){
        console.error("Profile fetch error :", error);
      }

    };

    fetchProfile();

  }, []);

  useEffect(() => {

    if(!sessionId) return;

    // if(messages.length > 0) return ;

    const loadMessages = async () => {
      try {

        const res = await fetch(
          `${API_BASE_URL}/api/chat/messages/${sessionId}`
        );

        const data = await res.json();

        if(!Array.isArray(data)) return;
        
        const formatted = data.map(m => ({
          role: m.role,
          content: m.message
        }));

        setMessages(formatted);

      } catch (error) {
        console.error("Error loading messages:", error);
      }

    };

    loadMessages();

  }, [sessionId]);

  useEffect(() => {
  bottomRef.current?.scrollIntoView({ behavior: "smooth" });
}, [messages]);

 const sendMessage = async () => {

  // if (!message.trim()) return; // for null message
  if (!sessionId && !message.trim()) return;

  if (!userProfile){
    alert("User profile not loaded yet");
    return;
  }   // for no user
  console.log("User Profile :", userProfile);

  const userText = message;

  const userMessage = {
    role: "user",
    content: message
  };

  let currentSession = sessionId;
  let updatedMessages;
  let isFirstMessage = false;

  if (!currentSession) {
    isFirstMessage = true;
    currentSession = await createSession(userText);
    updatedMessages = [userMessage];
  }else{
    updatedMessages = [...messages, userMessage];
  }

  setMessages(updatedMessages);
  setMessage("");
  setLoading(true);

  if (!isFirstMessage){
      await fetch(`${API_BASE_URL}/api/chat/message`, {
      method: "POST",
      headers: {
        "Content-Type": "application/json"
      },
      body: JSON.stringify({
        sessionId: currentSession,
        userId: localStorage.getItem("userId"),
        role: "user",
        message: userText
      })
    });
  }

  const res = await fetch(`${RAG_API_URL}/chat`, {
    method: "POST",
    headers: {
      "Content-Type": "application/json"
    },
    body: JSON.stringify({
      message: userText,
      user_profile: userProfile,
      last_messages: updatedMessages.slice(-4)
    })
  });

  const data = await res.json();
  console.log("Chatbot Response :",data);

  const botReply = {
    role: "assistant",
    content: data.reply || data.response || JSON.stringify(data)
  };

  setMessages([...updatedMessages, botReply]);

  if (currentSession) {
    await fetch(`${API_BASE_URL}/api/chat/message`, {
      method: "POST",
      headers: {
        "Content-Type": "application/json"
      },
      body: JSON.stringify({
        sessionId: currentSession,
        userId: localStorage.getItem("userId"),
        role: "assistant",
        message: botReply.content
      })
    });
  }

  setLoading(false);
};


 return (
  <div style={{display:"flex", flexDirection:"column", height:"90vh"}}>

      {!sessionId && messages.length === 0 && (
        <div
          style={{
            textAlign: "center",
            color: "#777",
            marginTop: "40px",
            fontSize: "18px"
          }}
        >
          Start a new conversation
        </div>
      )}

    {/* Chat messages */}
    <div style={{flex:1, overflowY:"auto", padding:"20px"}}>

      {messages.map((msg, index) => (
        <div key={index} style={{
          textAlign: msg.role === "user" ? "right" : "left",
          margin:"10px 0"
        }}>
          <span style={{
            background: msg.role === "user" ? "#4CAF50" : "#ddd",
            padding:"10px",
            borderRadius:"10px",
            display: "inline-block",
            maxWidth: "70%",
            wordWrap: "break-word",
            whiteSpace: "pre-wrap"
          }}>
            {msg.content}
          </span>
        </div>
      ))}
      <div ref={bottomRef}></div>

      {/* ✅ BOT TYPING INDICATOR */}
      {loading && (
        <div style={{
          textAlign: "left",
          margin: "10px 0"
        }}>
          <span style={{
            background: "#ddd",
            padding: "10px",
            borderRadius: "10px",
            display: "inline-block",
            maxWidth: "70%"
          }}>
            Bot is typing...
          </span>
        </div>
      )}

    </div>

    {/* Input field */}
    <div style={{display:"flex", padding:"10px", borderTop:"1px solid #ccc"}}>

      <input
        type="text"
        placeholder="Ask something..."
        value={message}
        onChange={(e)=>setMessage(e.target.value)}
        onKeyDown={(e)=>{
          if(e.key === "Enter") sendMessage();
        }}
        style={{flex:1, padding:"10px"}}
      />

      <button onClick={sendMessage}>
        Send
      </button>

    </div>

  </div>
);
}

export default ChatWindow;