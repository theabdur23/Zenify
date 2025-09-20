// frontend/src/pages/Register.jsx
import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import axios from "axios";
import "../styles/Register.css";

function Register() {
  const [form, setForm] = useState({
    name: "",
    profession: "",
    age: "",
    email: "",
    password: ""
  });

  const [message, setMessage] = useState("");
  const navigate = useNavigate();

  // Handle input changes
  const handleChange = (e) => {
    setForm({ ...form, [e.target.name]: e.target.value });
  };

  // Handle profession dropdown separately
  const handleProfessionChange = (e) => {
    setForm({ ...form, profession: e.target.value });
  };

  // Submit form to backend
  const handleRegister = async (e) => {
    e.preventDefault();
    try {
      await axios.post("http://localhost:5000/api/auth/register", form);
      setMessage("✅ Registration successful! Please login.");
      setTimeout(() => navigate("/login"), 1500);
    } catch (err) {
      setMessage(err.response?.data?.error || "❌ Registration failed. Try again.");
    }
  };

  return (
    <div className="register-container">
      <h2>Create Account</h2>
      <form className="register-form" onSubmit={handleRegister}>
        {/* Full Name */}
        <label>Full Name</label>
        <input
          type="text"
          name="name"
          placeholder="Enter your full name"
          value={form.name}
          onChange={handleChange}
          required
        />

        {/* Profession */}
        <label>Profession</label>
        <select
          name="profession"
          value={form.profession}
          onChange={handleProfessionChange}
          required
        >
          <option value="">-- Select Profession --</option>
          <option value="school">School</option>
          <option value="college">College</option>
        </select>

        {/* Conditional fields */}
        {form.profession === "school" && (
          <>
            <label>Class</label>
            <select name="class" onChange={handleChange} required>
              <option value="">-- Select Class --</option>
              <option value="6">Class 6</option>
              <option value="7">Class 7</option>
              <option value="8">Class 8</option>
              <option value="9">Class 9</option>
              <option value="10">Class 10</option>
              <option value="11">Class 11</option>
              <option value="12">Class 12</option>
            </select>
          </>
        )}

        {form.profession === "college" && (
          <>
            <label>Year</label>
            <select name="year" onChange={handleChange} required>
              <option value="">-- Select Year --</option>
              <option value="1">1st Year</option>
              <option value="2">2nd Year</option>
              <option value="3">3rd Year</option>
              <option value="4">4th Year</option>
            </select>
          </>
        )}

        {/* Age */}
        <label>Age</label>
        <input
          type="number"
          name="age"
          placeholder="Enter your age"
          value={form.age}
          onChange={handleChange}
          required
        />

        {/* Email */}
        <label>Email</label>
        <input
          type="email"
          name="email"
          placeholder="Enter your email"
          value={form.email}
          onChange={handleChange}
          required
        />

        {/* Password */}
        <label>Password</label>
        <input
          type="password"
          name="password"
          placeholder="Enter your password"
          value={form.password}
          onChange={handleChange}
          required
        />

        {/* Submit */}
        <button type="submit">Register</button>
      </form>

      {/* Message */}
      <p style={{ color: message.startsWith("✅") ? "green" : "red" }}>{message}</p>

      {/* Link to login */}
      <p className="login-link">
        Already have an account? <Link to="/login">Login</Link>
      </p>
    </div>
  );
}

export default Register;