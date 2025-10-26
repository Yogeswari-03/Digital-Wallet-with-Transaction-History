import express from "express";
import { protect } from "../middleware/authMiddleware.js";
import { getWallet, addFunds, transfer } from "../controllers/walletController.js";
const router = express.Router();
router.get("/", protect, getWallet);
router.post("/add", protect, addFunds);
router.post("/transfer", protect, transfer);
export default router;
