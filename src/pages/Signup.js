import { useState } from "react";
import { useNavigate, Link, useParams } from "react-router-dom";
import axios from "axios";
import "./Auth.css";

function Signup() {

  const { role } = useParams(); // ✅ Get role from URL

  const [formData, setFormData] = useState({
    name: "",
    email: "",
    dob: "",
    city: "",
    state: "",
    pincode: "",
    mobile: "",
    password: ""
  });

  const navigate = useNavigate();

  const API_URL = "https://civicconnect-backend-5.onrender.com";

  const handleChange = (e) => {
    setFormData({
      ...formData,
      [e.target.name]: e.target.value
    });
  };

  const handleSubmit = (e) => {
    e.preventDefault();

    const userData = {
      name: formData.name,
      email: formData.email,
      role: role
    };

    localStorage.setItem(
      "loggedInUser",
      JSON.stringify(userData)
    );

    alert("Registration Successful!");

    navigate(
      role === "admin"
        ? "/admin"
        : "/citizen"
    );
  };

  return (
    <div className="auth-page">
      <div className="auth-card">
        <h2 className="portal-title">Smart Civic-Connect Portal</h2>
        <h3 className="auth-heading">
          {role === "admin" ? "Admin Registration" : "Citizen Registration"}
        </h3>

        <form onSubmit={handleSubmit}>

          <label>Full Name</label>
          <input
            type="text"
            name="name"
            placeholder="Enter your full name"
            onChange={handleChange}
            required
          />

          <label>Email ID</label>
          <input
            type="email"
            name="email"
            placeholder="Enter your email address"
            onChange={handleChange}
            required
          />

          <label>Date of Birth</label>
          <input
            type="date"
            name="dob"
            onChange={handleChange}
            required
          />

          <label>City</label>
          <input
            type="text"
            name="city"
            placeholder="Enter your city"
            onChange={handleChange}
            required
          />

          <label>State</label>
          <input
            type="text"
            name="state"
            placeholder="Enter your state"
            onChange={handleChange}
            required
          />

          <label>Pincode</label>
          <input
            type="number"
            name="pincode"
            placeholder="Enter your pincode"
            onChange={handleChange}
            required
          />

          <label>Mobile Number</label>
          <input
            type="text"
            name="mobile"
            placeholder="Enter your mobile number"
            onChange={handleChange}
            required
          />

          {/* ✅ Removed manual role selection */}

          <label>Password</label>
          <input
            type="password"
            name="password"
            placeholder="Create strong password"
            onChange={handleChange}
            required
          />

          <button type="submit">Register</button>
        </form>

        <p>
          Already have account? <Link to={`/login/${role}`}>Login</Link>
        </p>
      </div>
    </div>
  );
}

export default Signup;