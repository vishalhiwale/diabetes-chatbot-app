import express from "express";
import bcrypt from "bcryptjs";
import jwt from "jsonwebtoken";
import User from "../models/User.js";

const router = express.Router();

router.post("/signup", async (req, res) => {
  const { name, email, password, age, gender, weight, bloodPressure,
    diabetesType, medications,allergies, dietPreference, otherDiseases
   } = req.body;

  const existingUser = await User.findOne({email});

  if (existingUser){
    return res.status(400).json({message: "User already exists!"});
  }

  const hashedPassword = await bcrypt.hash(password, 10);

  const newUser = new User({
    name,
    email,
    password: hashedPassword,
    age,
    gender,
    weight,
    bloodPressure,
    diabetesType,
    medications,
    allergies,
    dietPreference,
    otherDiseases
  });

  await newUser.save();

  res.status(201).json({ message: "Signup successful" });
});

router.post("/login", async (req, res) => {
  const { email, password } = req.body;

  const user = await User.findOne({ email });

  if (!user) {
    return res.status(404).json({ message: "User not found. Please sign up" });
  }
  const isMatch = await bcrypt.compare(password, user.password);

  if (!isMatch){
    return res.status(400).json({ message: "Invalid credentials" });
  }
  // const token = jwt.sign({ id: user._id }, process.env.JWT_SECRET);

  res.json({
    message: "Login successful",
    user:{
      id : user._id,
      name: user.name,
      email: user.email
    }
  });
});

export default router;