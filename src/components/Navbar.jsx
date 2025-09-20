import React from "react";
import { motion } from "framer-motion";
import logoImg from "../assets/mmr 2.png";     // separated logo image
import textImg from "../assets/logo font 2.png";   // separated text image
import "../styles/Navbar.css";

const ZenifyAnimation = () => {
  return (
    <div className="zenify-container">
      {/* Top-right auth buttons */}
      <div className="auth-buttons">
        <button onClick={() => window.location.href="/Login"}>Login</button>
        <button onClick={() => window.location.href="/Register"}>Register</button>
      </div>

      {/* Logo */}
      <motion.img
        src={logoImg}
        alt="Zenify Logo"
        className="zenify-part"
        initial={{ x: "-100vw", opacity: 0 }}   // start offscreen left
        animate={{ x: 0, opacity: 1 }}          // move to center
        transition={{ type: "spring", stiffness: 70, damping: 20, duration: 1.5 }}
      />

      {/* Text */}
      <motion.img
        src={textImg}
        alt="Zenify Text"
        className="zenify-part"
        initial={{ x: "100vw", opacity: 0 }}    // start offscreen right
        animate={{ x: 0, opacity: 1 }}          // move to center
        transition={{ type: "spring", stiffness: 70, damping: 20, duration: 1.5 }}
      />
    </div>
  );
};

export default ZenifyAnimation;
