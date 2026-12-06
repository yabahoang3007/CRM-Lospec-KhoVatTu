import express from "express";
import {
  getQuotes,
  getQuoteDetail,
  createQuote,
  deleteQuote,
} from "../controllers/quoteController.js";
import { authMiddleware } from "../middleware/auth.js";
import { checkRole } from "../middleware/role.js";

const quoteRouter = express.Router();

quoteRouter.use(authMiddleware);

quoteRouter.get("/", getQuotes);
quoteRouter.get("/:id", getQuoteDetail);
quoteRouter.post("/", checkRole(["admin", "manager", "staff"]), createQuote);
quoteRouter.delete("/:id", checkRole(["admin", "manager"]), deleteQuote);

export default quoteRouter;
