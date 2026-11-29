import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { API_BASE_URL } from "../../config";

function Signup() {
    
    const navigate = useNavigate();

    const [form, setForm] = useState({
        name: "",
        age: "",
        email: "",
        password: "",
        diabetesType: "",
        medication: "",
        allergies: "",
        weight: "",
        gender: "",
        bloodPressure: "",
        otherDiseases: ""
  });

  const handleChange = (e) => {
    setForm({
      ...form,
      [e.target.name]: e.target.value
    });
  };

  const handleSignup = async () => {
    const response = await fetch(`${API_BASE_URL}/api/auth/signup`, {
      method: "POST",
      headers: {
        "Content-Type": "application/json"
      },
      body: JSON.stringify(form)
    });

    const data = await response.json();
    console.log("Sign Up Response :", data);
 
   if(localStorage.getItem("userId")){
      localStorage.removeItem("userId");
    }

    console.log(data);

    if(response.ok){
        alert("SignUp Successful");
        localStorage.setItem("userId", data.user.id)
        navigate("/dashboard");
    }else{
        alert(data.message);
    }
  };

  return (
    <div style={{ textAlign: "center", marginTop: "100px" }}>
      <h2>Signup</h2>

      <input name="name" placeholder="Name" onChange={handleChange} /><br/><br/>

      <input name="email" placeholder="Email" onChange={handleChange} /><br/><br/>

      <input name="password" type="password" placeholder="Password" onChange={handleChange} /><br/><br/>

      <input name="age" placeholder="Age" onChange={handleChange} /><br/><br/>

      <input name="gender" placeholder="Gender" onChange={handleChange} /><br/><br/>

      <input name="weight" placeholder="Weight (Kg)" onChange={handleChange} /><br/><br/>

      <input name="bloodPressure" placeholder="Blood Pressure" onChange={handleChange} /><br/><br/>

      <input name="diabetesType" placeholder="Diabetes Type" onChange={handleChange} /><br/><br/>

      <input name="medications" placeholder="Medication" onChange={handleChange} /><br/><br/>

      <input name="allergies" placeholder="Allergies" onChange={handleChange} /><br/><br/>

      <input name="dietPreference" placeholder="Diet Preference" onChange={handleChange} /><br/><br/>

      <input name="otherDiseases" placeholder="Other Diseases" onChange={handleChange} /><br/><br/>

      <button onClick={handleSignup}>Create Account</button>
    </div>
  );
}

export default Signup;