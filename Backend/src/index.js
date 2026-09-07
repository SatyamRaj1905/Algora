const express = require("express");
const app = express();
require("dotenv").config();
const main = require("./config/db");
const redisClient = require('./config/redis');
const cors = require("cors");
const cookieParser = require("cookie-parser");
const fs = require("fs");
const path = require("path");
const authRouter = require("./routes/user-Authentication");
const problemRouter = require("./routes/problemCreator");
const submissionRouter = require("./routes/submit");

const allowedOrigins = (process.env.FRONTEND_URL || "http://localhost:5173")
    .split(",")
    .map((origin) => origin.trim())
    .filter(Boolean);

if (process.env.RENDER_EXTERNAL_URL) {
    allowedOrigins.push(process.env.RENDER_EXTERNAL_URL);
}

allowedOrigins.push(
    `http://localhost:${process.env.PORT || 3000}`,
    `http://127.0.0.1:${process.env.PORT || 3000}`,
);

app.use(cors({
    origin(origin, callback) {
        // Requests without an Origin header include Postman and server-to-server calls.
        if (!origin || allowedOrigins.includes(origin)) {
            return callback(null, true);
        }

        return callback(new Error("This frontend origin is not allowed by CORS."));
    },
    credentials: true,
}));
app.use(express.json({ limit: "1mb" }));
app.use(cookieParser());

app.get("/health", (req, res) => {
    res.status(200).json({
        status: "ok",
        message: "Algora API, MongoDB, and Redis are ready.",
        services: {
            api: "connected",
            database: "connected",
            redis: redisClient.isReady ? "connected" : "connecting",
        },
    });
});

app.use("/user", authRouter);
app.use("/problem", problemRouter);
app.use("/submission", submissionRouter);

// On a full-stack Render deployment, Express serves the built React app too.
const frontendBuildPath = path.join(__dirname, "../../Frontend/dist");
if (fs.existsSync(frontendBuildPath)) {
    app.use(express.static(frontendBuildPath));
    app.use((req, res, next) => {
        if (req.method === "GET" && req.accepts("html")) {
            return res.sendFile(path.join(frontendBuildPath, "index.html"));
        }

        return next();
    });
}

const initializeConnection = async () => {
    try{
        const redisConnection = redisClient.isOpen
            ? Promise.resolve()
            : redisClient.connect();

        await Promise.all([main(), redisConnection]);
        console.log("MongoDB and Redis connected");
        
        const port = process.env.PORT || 3000;
        return app.listen(port, () => {
            console.log("Server listening at port number: " + port);
        });

    }
    catch(err){
        console.error("Server startup failed: " + err.message);
        if (redisClient.isOpen) {
            redisClient.destroy();
        }
        process.exitCode = 1;
        return null;
    }
};

if (require.main === module) {
    initializeConnection();
}

module.exports = { app, initializeConnection };
