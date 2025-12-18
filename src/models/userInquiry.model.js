// src/models/UserInquiry.model.js
import mongoose from "mongoose";

const userInquirySchema = new mongoose.Schema(
  {
    name: { type: String, required: true },
    email: { type: String, required: true },
    mobile: { type: String, required: true },
    purpose: { type: String },
    source: { type: String }, // YouTube, Instagram etc
  },
  { timestamps: true }
);

export default mongoose.model("UserInquiry", userInquirySchema);
