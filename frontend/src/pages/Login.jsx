import { useState } from "react";
import { useNavigate } from "react-router-dom";
import {Link} from "react-router-dom";
import { API_BASE_URL } from "../../config";

function Login() {

  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");

  const navigate = useNavigate();

  const handleLogin = async (e) => {
  e.preventDefault();

  const response = await fetch(`${API_BASE_URL}/api/auth/login`, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
    },
    body: JSON.stringify({
      email,
      password,
    }),
  });
  // to remove from localStorage
  if(localStorage.getItem("userId")){
    localStorage.removeItem("userId");
  }

  const data = await response.json();
  // For validaion checking the response
  // console.log("Login response", data);
  // console.log("ID:", data.user.id);

  if (response.ok) {
    alert("Login successful");
    // Save logged-in user id
    localStorage.setItem("userId", data.user.id);
    localStorage.setItem("user", JSON.stringify(data.user));

    // go to dashboard
    navigate("/dashboard");

  } else {
    alert(data.message);
  }
};

  return (
    <form onSubmit={handleLogin}>
      <input
        type="email"
        placeholder="Enter email"
        value={email}
        onChange={(e) => setEmail(e.target.value)}
      />

      <input
        type="password"
        placeholder="Enter password"
        value={password}
        onChange={(e) => setPassword(e.target.value)}
      />

      <button type="submit">Login</button>
      <p>
        New user? <Link to="/signup">Sign up</Link>
     </p>
    
    </form>
  );
}

export default Login;