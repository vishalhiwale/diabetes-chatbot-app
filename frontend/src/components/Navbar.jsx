import { useState } from "react";
import { useNavigate } from "react-router-dom";

const Navbar = () => {

  const navigate = useNavigate();
  const [open,setOpen] = useState(false);

  const user = JSON.parse(localStorage.getItem("user") || "{}");

  const handleLogout = () => {
    localStorage.removeItem("user");
    localStorage.removeItem("userId");
    navigate("/");
  };

  return (
    <div style={{
      display:"flex",
      justifyContent:"space-between",
      alignItems:"center",
      padding:"12px 25px",
      background:"#f5f5f5",
      borderBottom:"1px solid #ddd"
    }}>

      {/* Left side */}
      <h3 style={{margin:0}}>Diabetes Chatbot</h3>

      {/* Right side profile */}
      <div style={{position:"relative"}}>

        <div
          onClick={()=>setOpen(!open)}
          style={{
            display:"flex",
            alignItems:"center",
            cursor:"pointer",
            gap:"10px"
          }}
        >
          {/* Avatar */}
          <div style={{
            width:"35px",
            height:"35px",
            borderRadius:"50%",
            background:"#4CAF50",
            color:"white",
            display:"flex",
            alignItems:"center",
            justifyContent:"center",
            fontWeight:"bold"
          }}>
            { user?.name ? user.name.charAt(0).toUpperCase() : "?" }
          </div>

          <span>{user?.name || "User"}</span>

        </div>

        {/* Dropdown */}
        {open && (
          <div style={{
            position:"absolute",
            right:0,
            top:"45px",
            background:"white",
            border:"1px solid #ddd",
            borderRadius:"8px",
            width:"150px",
            boxShadow:"0px 2px 10px rgba(0,0,0,0.1)"
          }}>

            <div
              style={{padding:"10px",cursor:"pointer"}}
              onClick={()=>navigate("/profile")}
            >
              Profile
            </div>

            <div
              style={{padding:"10px",cursor:"pointer"}}
              onClick={handleLogout}
            >
              Logout
            </div>

          </div>
        )}

      </div>

    </div>
  );
};
export default Navbar;