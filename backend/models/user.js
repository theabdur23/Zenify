import mongoose from "mongoose";

const userSchema = new mongoose.Schema({
  name: String,
  age: Number,
  gender: String,
  location: String,
  email: { type: String, unique: true },
  password: String
}, { timestamps: true });

export default mongoose.model("User", userSchema);