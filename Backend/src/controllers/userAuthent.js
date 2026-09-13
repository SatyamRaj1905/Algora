const User = require("../models/user");
const validate = require('../utils/validator');
const bcrypt = require('bcrypt');
const jwt = require('jsonwebtoken');
const redisClient = require('../config/redis')
const Problem = require('../models/problem');
const Submission = require('../models/submission');

const getCookieOptions = () => ({
    maxAge: 60 * 60 * 1000,
    httpOnly: true,
    secure: process.env.NODE_ENV === "production",
    sameSite: process.env.NODE_ENV === "production" ? "none" : "lax",
});

const getSafeUser = (user) => ({
    firstName: user.firstName,
    lastName: user.lastName || "",
    emailId: user.emailId,
    _id: user._id,
    role: user.role,
});

const sendAuthError = (res, error, defaultStatus = 400) => {
    const isDuplicateEmail = error?.code === 11000;

    return res.status(isDuplicateEmail ? 409 : defaultStatus).json({
        message: isDuplicateEmail
            ? "An account with this email already exists."
            : error.message,
    });
};

// Register
const register = async (req, res) => {
    try {
        validate(req.body);

        const {firstName, lastName, emailId, password, age} = req.body;
        const hashedPassword = await bcrypt.hash(password, 10);
        const user = await User.create({
            firstName,
            emailId,
            password: hashedPassword,
            role: 'user',
            ...(lastName ? { lastName } : {}),
            ...(age ? { age } : {}),
        });
        const token = jwt.sign({_id:user._id , emailId:emailId, role:'user'},process.env.JWT_KEY,{expiresIn: 60*60});
    
        res.cookie('token', token, getCookieOptions());
        res.status(201).json({
            user: getSafeUser(user),
            message:"Registered Successfully"
        })

    } catch (error) {
        return sendAuthError(res, error);
        
    }
}

const loginWithRole = async (req, res, requiredRole) => {
    try{
        const {emailId, password} = req.body;

        if(!emailId)
            throw new Error("Invalid Credentials");
        if(!password)
            throw new Error("Invalid Credentials");

        const user = await User.findOne({emailId});

        if(!user)
            throw new Error("Invalid Credentials");

        const match = await bcrypt.compare(password,user.password);

        if(!match)
            throw new Error("Invalid Credentials");

        if(requiredRole && user.role !== requiredRole)
            throw new Error("Invalid Credentials");

        const token =  jwt.sign({_id:user._id , emailId:emailId, role:user.role},process.env.JWT_KEY,{expiresIn: 60*60});
        res.cookie('token', token, getCookieOptions());
        res.status(200).json({
            user: getSafeUser(user),
            message:"Logged In Successfully"
        })
    }
    catch(err){
        return sendAuthError(res, new Error("Invalid Credentials"), 401);
    }
};

// Login
const login = (req, res) => loginWithRole(req, res);

// Admin login uses the same response for an unknown account, an incorrect
// password, and a valid account without the admin role.
const adminLogin = (req, res) => loginWithRole(req, res, "admin");

// Logout
const logout = async(req,res)=>{
    try{
        const {token} = req.cookies;
        const payload = jwt.decode(token);

        await redisClient.set(`token:${token}`,'Blocked');
        await redisClient.expireAt(`token:${token}`,payload.exp); 

        res.clearCookie("token", {
            httpOnly: true,
            secure: process.env.NODE_ENV === "production",
            sameSite: process.env.NODE_ENV === "production" ? "none" : "lax",
        });
        res.status(200).json({ message: "Logged out successfully." });

    }
    catch(error){
       return sendAuthError(res, error, 503);
    }
}

// AdminRegister
const adminRegister = async(req,res)=>{
    try{
      validate(req.body); 
      const {firstName, lastName, emailId, password, age}  = req.body;
      const hashedPassword = await bcrypt.hash(password, 10);
      const user = await User.create({
          firstName,
          emailId,
          password: hashedPassword,
          role: "admin",
          ...(lastName ? { lastName } : {}),
          ...(age ? { age } : {}),
      });

      res.status(201).json({
          user: getSafeUser(user),
          message: "Admin registered successfully.",
      });
    }
    catch(err){
        return sendAuthError(res, err);
    }
}

const getCurrentUser = async (req, res) => {
    try {
        const [submissionCount, acceptedCount, recentSubmissions] = await Promise.all([
            Submission.countDocuments({ userId: req.result._id }),
            Submission.countDocuments({ userId: req.result._id, status: "accepted" }),
            Submission.find({ userId: req.result._id })
                .select("problemId language status runtime testCasesPassed testCasesTotal createdAt")
                .populate("problemId", "title difficulty")
                .sort({ createdAt: -1 })
                .limit(5),
        ]);

        return res.status(200).json({
            user: getSafeUser(req.result),
            stats: {
                solved: (req.result.problemSolved || []).length,
                submissions: submissionCount,
                acceptedSubmissions: acceptedCount,
            },
            recentSubmissions,
        });
    } catch (error) {
        return sendAuthError(res, error, 500);
    }
};

const getLeaderboard = async (req, res) => {
    try {
        const leaders = await User.aggregate([
            { $match: { role: "user" } },
            {
                $project: {
                    firstName: 1,
                    lastName: 1,
                    createdAt: 1,
                    solvedCount: { $size: { $ifNull: ["$problemSolved", []] } },
                },
            },
            { $sort: { solvedCount: -1, createdAt: 1 } },
            { $limit: 50 },
        ]);

        return res.status(200).json(leaders);
    } catch (error) {
        return sendAuthError(res, error, 500);
    }
};

const getAdminOverview = async (req, res) => {
    try {
        const [users, admins, problems, submissions, accepted] = await Promise.all([
            User.countDocuments({ role: "user" }),
            User.countDocuments({ role: "admin" }),
            Problem.countDocuments(),
            Submission.countDocuments(),
            Submission.countDocuments({ status: "accepted" }),
        ]);

        return res.status(200).json({ users, admins, problems, submissions, accepted });
    } catch (error) {
        return sendAuthError(res, error, 500);
    }
};

const getAllUsers = async (req, res) => {
    try {
        const users = await User.find({})
            .select("firstName lastName emailId role problemSolved createdAt")
            .sort({ createdAt: -1 });

        return res.status(200).json(users.map((user) => ({
            ...getSafeUser(user),
            solvedCount: (user.problemSolved || []).length,
            createdAt: user.createdAt,
        })));
    } catch (error) {
        return sendAuthError(res, error, 500);
    }
};

module.exports = {
    register,
    login,
    adminLogin,
    logout,
    adminRegister,
    getCurrentUser,
    getLeaderboard,
    getAdminOverview,
    getAllUsers,
}
