import mongoose from "mongoose";

const UserSchema = new mongoose.Schema({
  name: String,
  email: {
    type: String,
    unique: true,
  },
  password: {
    type: String,
    unique:true,
  },
  age: Number,
  gender: String,
  weight: String,
  bloodPressure: String,
  diabetesType: String,
  medications: String,
  allergies: String,
  dietPreference: String,
  otherDiseases: String

});

export default mongoose.model("User", UserSchema);