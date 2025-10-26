import Wallet from "../models/Wallet.js";
import Transaction from "../models/Transaction.js";
import User from "../models/User.js";
import mongoose from "mongoose";

export const getWallet = async (req,res) => {
  const wallet = await Wallet.findOne({user: req.user._id});
  const txs = await Transaction.find({wallet: wallet._id}).sort({createdAt:-1});
  res.json({wallet, transactions: txs});
};

export const addFunds = async (req,res) => {
  const { amount, description } = req.body;
  if (!amount || amount <= 0) return res.status(400).json({message:"Invalid amount"});
  const wallet = await Wallet.findOne({user: req.user._id});
  wallet.balance += Number(amount);
  await wallet.save();
  await Transaction.create({wallet: wallet._id, type: "credit", amount, description, toUser: req.user._id});
  res.json({wallet});
};

export const transfer = async (req,res) => {
  const { toEmail, amount, description } = req.body;
  if (!toEmail || !amount || amount <= 0) return res.status(400).json({message:"Invalid"});
  if (req.user.email === toEmail) return res.status(400).json({message:"Cannot transfer to self"});

  const session = await mongoose.startSession();
  try {
    session.startTransaction();
    const fromWallet = await Wallet.findOne({user: req.user._id}).session(session);
    if (!fromWallet || fromWallet.balance < amount) throw new Error("Insufficient balance");
    const toUser = await User.findOne({email: toEmail}).session(session);
    if (!toUser) throw new Error("Recipient not found");
    const toWallet = await Wallet.findOne({user: toUser._id}).session(session);
    // debit from sender
    fromWallet.balance -= Number(amount);
    await fromWallet.save({session});
    // credit to receiver
    toWallet.balance += Number(amount);
    await toWallet.save({session});
    // create transactions (both sides)
    await Transaction.create([{wallet: fromWallet._id, type:"debit", amount, fromUser:req.user._id, toUser:toUser._id, description},
                              {wallet: toWallet._id, type:"credit", amount, fromUser:req.user._id, toUser:toUser._id, description}], {session});
    await session.commitTransaction();
    res.json({message:"Transfer success"});
  } catch(err){
    await session.abortTransaction();
    res.status(400).json({message: err.message});
  } finally {
    session.endSession();
  }
};
