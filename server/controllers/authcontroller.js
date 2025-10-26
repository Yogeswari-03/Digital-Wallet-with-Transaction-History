import jwt from "jsonwebtoken";
import User from "../models/User.js";
import Wallet from "../models/Wallet.js";

const genToken = (id) => jwt.sign({id}, process.env.JWT_SECRET, {expiresIn:"7d"});

export const register = async (req,res) => {
  const {name,email,password} = req.body;
  if (!email || !password) return res.status(400).json({message:"Missing"});
  let user = await User.findOne({email});
  if (user) return res.status(400).json({message:"User exists"});
  user = await User.create({name,email,password});
  // create wallet
  await Wallet.create({user: user._id, balance: 0});
  res.json({token: genToken(user._id), user:{id:user._id,name:user.name,email:user.email}});
};

export const login = async (req,res) => {
  const {email,password} = req.body;
  const user = await User.findOne({email});
  if (!user) return res.status(400).json({message:"Invalid creds"});
  const ok = await user.matchPassword(password);
  if (!ok) return res.status(400).json({message:"Invalid creds"});
  res.json({token: genToken(user._id), user:{id:user._id,name:user.name,email:user.email}});
};
