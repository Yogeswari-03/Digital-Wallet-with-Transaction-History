import mongoose from "mongoose";

const txSchema = new mongoose.Schema({
  wallet: { type: mongoose.Schema.Types.ObjectId, ref: "Wallet", required: true },
  type: { type: String, enum: ["credit","debit","transfer"], required: true },
  amount: { type: Number, required: true },
  fromUser: { type: mongoose.Schema.Types.ObjectId, ref: "User" }, // optional
  toUser: { type: mongoose.Schema.Types.ObjectId, ref: "User" },   // optional
  description: String
}, { timestamps: true });

export default mongoose.model("Transaction", txSchema);
