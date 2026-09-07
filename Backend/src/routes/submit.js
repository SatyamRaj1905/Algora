const express = require("express");
const { runCode, submitCode, getSubmissionHistory } = require("../controllers/userSubmission");
const userMiddleware = require("../middlewares/usermiddleware");

const submissionRouter = express.Router();

// :id is the MongoDB id of the problem being run or submitted.
// Guests may run code, but only logged-in users may submit or view history.
submissionRouter.post("/run/:id", runCode);
submissionRouter.post("/submit/:id", userMiddleware, submitCode);
submissionRouter.get("/history", userMiddleware, getSubmissionHistory);

module.exports = submissionRouter;
