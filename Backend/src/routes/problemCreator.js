const express = require('express');

const problemRouter =  express.Router();
const adminMiddleware = require("../middlewares/adminMiddleware");
const {
    createProblem,
    updateProblem,
    deleteProblem,
    getProblemById,
    getProblemSolution,
    getAdminProblemById,
    getAllProblem,
    solvedAllProblembyUser,
    submittedProblem,
} = require("../controllers/userProblem");
const userMiddleware = require("../middlewares/usermiddleware");
const chat = require("../controllers/problemChat");


// Create, Update and Delete 
problemRouter.post("/create",adminMiddleware ,createProblem);
problemRouter.put("/update/:id",adminMiddleware, updateProblem);
problemRouter.delete("/delete/:id",adminMiddleware, deleteProblem);
problemRouter.get("/admin/:id", adminMiddleware, getAdminProblemById);

// Anyone can browse the problem list and read safe user-facing fields.
problemRouter.get("/problemById/:id", getProblemById);
problemRouter.post("/chat/:id", chat);
problemRouter.get("/solution/:id", getProblemSolution);
problemRouter.get("/getAllProblem", getAllProblem);
problemRouter.get("/problemSolvedByUser",userMiddleware, solvedAllProblembyUser);
problemRouter.get("/submittedProblem/:pid",userMiddleware,submittedProblem);


module.exports = problemRouter;
