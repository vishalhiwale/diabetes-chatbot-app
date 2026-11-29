import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { API_BASE_URL } from "../../config";
import axios from "axios";

const initialState = {
  name: "",
  age: "",
  gender: "",
  weight: "",
  bloodPressure: "",
  diabetesType: "",
  medications: "",
  allergies: "",
  dietPreference: "",
  otherDiseases: ""
};

export const Profile = () => {
  const userId = localStorage.getItem("userId");
  const navigate = useNavigate();
  
  const [data, setData] = useState(initialState);
  const [loading, setLoading] = useState(true);

  // Fetch profile
  useEffect(() => {
    const fetchProfile = async () => {
      try {
        const res = await axios.get(
          `${API_BASE_URL}/api/users/${userId}`
        );

        // Merge with initial state (IMPORTANT FIX)
        setData({ ...initialState, ...res.data });
      } catch (err) {
        console.error("Error fetching profile:", err);
      } finally {
        setLoading(false);
      }
    };

    fetchProfile();
  }, [userId]);

  // Handle input change (generic)
  const handleChange = (e) => {
    const { name, value } = e.target;
    setData((prev) => ({
      ...prev,
      [name]: value
    }));
  };

  // Update profile
  const handleUpdate = async () => {
    try {
      const res = await axios.put(
        `${API_BASE_URL}/api/users/${userId}`,
        data
      );
      // store updates user data
      localStorage.setItem("user", JSON.stringify(res.data));
      alert("Profile updated successfully");
      navigate("/dashboard"); //redirect to dashboard
    } catch (err) {
      console.error("Update failed:", err);
      alert("Failed to update profile");
    }
  };

  if (loading) return <h3>Loading...</h3>;

  return (
    <div style={{
      display: "flex",
      justifyContent: "center",
      alignItems: "center",
      minHeight: "100vh",
      background: "#f5f5f5"
    }}>

     <div style={{
      width: "400px",
      background: "white",
      padding: "25px",
      borderRadius: "10px",
      boxShadow: "0px 4px 15px rgba(0,0,0,0.1)"
    }}>

      <h2 style={{ textAlign: "center", marginBottom: "20px" }}>User Profile</h2>

      {[
        { label: "Name", name: "name" },
        { label: "Age", name: "age" },
        { label: "Gender", name: "gender" },
        { label: "Weight", name: "weight" },
        { label: "Blood Pressure", name: "bloodPressure" },
        { label: "Diabetes Type", name: "diabetesType" },
        { label: "Medications", name: "medications" },
        { label: "Allergies", name: "allergies" },
        { label: "Diet Preference", name: "dietPreference" },
        { label: "Other Diseases", name: "otherDiseases" }
      ].map((field) => (
        <div key={field.name} style={{ marginBottom: "12px" }}>
          <label>{field.label}</label>
          <br />
          <input
            name={field.name}
            value={data[field.name] || ""}
            onChange={handleChange}
            style={{
              width: "95%",
              padding: "8px",
              marginTop: "5px",
              borderRadius: "5px",
              border: "1px solid #ccc"
            }}
            />
        </div>
      ))}

      <button 
        onClick={handleUpdate}
        style={{
          width: "100%",
          padding: "10px",
          background: "#4CAF50",
          color: "white",
          border: "none",
          borderRadius: "5px",
          cursor: "pointer",
          marginTop: "10px"
        }}
        >
        Update Profile</button>
      </div>
    </div>
  );
};