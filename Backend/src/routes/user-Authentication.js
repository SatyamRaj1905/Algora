const express = require('express');
const authRouter =  express.Router();
const {
    register,
    login,
    adminLogin,
    logout,
    adminRegister,
    getCurrentUser,
    getLeaderboard,
    getAdminOverview,
    getAllUsers,
} = require('../controllers/userAuthent')
const userMiddleware = require("../middlewares/usermiddleware");
const adminMiddleware = require("../middlewares/adminMiddleware")

authRouter.post('/register', register);
authRouter.post('/login', login);
authRouter.post('/admin/login', adminLogin);
authRouter.post('/logout', userMiddleware,  logout);
authRouter.get('/me', userMiddleware, getCurrentUser);
authRouter.get('/leaderboard', getLeaderboard);
authRouter.post('/admin/register', adminMiddleware, adminRegister);
authRouter.get('/admin/overview', adminMiddleware, getAdminOverview);
authRouter.get('/admin/users', adminMiddleware, getAllUsers);


module.exports = authRouter;
