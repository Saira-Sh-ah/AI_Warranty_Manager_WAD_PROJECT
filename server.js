
import dns from "node:dns";

// Use public DNS servers for MongoDB Atlas SRV lookup
dns.setServers(["8.8.8.8", "1.1.1.1"]);

import express from "express";
import chatRoutes from "./routes/chatRoutes.js";
import mongoose from "mongoose";
import dotenv from "dotenv";
import session from "express-session";
import MongoStore from "connect-mongo";
import path from "path";
import { fileURLToPath } from "url";

import authRoutes from "./routes/authRoutes.js";
import dashboardRoutes from "./routes/dashboardRoutes.js";
import documentRoutes from "./routes/uploadRoutes.js";
import User from "./models/User.js";

dotenv.config();

const app = express();

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

// ==================================
// BASIC MIDDLEWARE
// ==================================

app.use(express.json());
app.use(express.urlencoded({ extended: true }));

// ==================================
// SESSION CONFIGURATION
// ==================================

app.use(
    session({
        name: "connect.sid",
        secret: process.env.SESSION_SECRET,
        resave: false,
        saveUninitialized: false,

        store: MongoStore.create({
            mongoUrl: process.env.MONGO_URI,
            collectionName: "sessions",
            ttl: 60 * 60 * 24 * 30
        }),

        cookie: {
            httpOnly: true,
            secure: process.env.NODE_ENV === "production",
            sameSite: "lax"
        }
    })
);

// ==================================
// AUTHENTICATION MIDDLEWARE
// ==================================

function requireAuth(req, res, next) {
    if (req.session && req.session.userId) {
        return next();
    }

    return res.redirect("/login");
}

// ==================================
// PROTECT DIRECT HTML FILE ACCESS
// ==================================

// These pages can be accessed without logging in.
const publicPages = [
    "index.html",
    "Login.html",
    "SignUp.html",
    "forgot-password.html",
    "reset-password.html"
];

app.use("/pages/html", (req, res, next) => {
    const requestedPage = path.basename(req.path);

    if (publicPages.includes(requestedPage)) {
        return next();
    }

    return requireAuth(req, res, next);
});

// ==================================
// STATIC FILES
// ==================================

app.use(
    "/pages",
    express.static(path.join(__dirname, "Public", "pages"))
);

app.use(
    "/assets",
    express.static(path.join(__dirname, "Public", "assets"))
);

app.use(
    "/shared",
    express.static(path.join(__dirname, "Public", "shared"))
);

// ==================================
// BACKEND API ROUTES
// ==================================

app.use("/api/auth", authRoutes);

app.use("/documents", requireAuth, documentRoutes);

app.use("/dashboard", requireAuth, dashboardRoutes);

app.use("/api/chat", requireAuth, chatRoutes);

// ==================================
// FRONTEND PAGE ROUTES
// ==================================

// Homepage
app.get("/", (req, res) => {
    res.sendFile(
        path.join(__dirname, "Public", "pages", "html", "index.html")
    );
});

// Signup
app.get("/signup", (req, res) => {
    res.sendFile(
        path.join(__dirname, "Public", "pages", "html", "SignUp.html")
    );
});

// LOGIN PAGE
app.get("/login", async (req, res) => {
    try {
        // Check whether a session exists
        if (req.session && req.session.userId) {

            // Check whether the user still exists in MongoDB
            const user = await User.findById(req.session.userId);

            if (user) {
                // Valid user: redirect to dashboard
                return res.redirect("/dashboard.html");
            }

            // User was deleted: destroy the old session
            return req.session.destroy((error) => {
                if (error) {
                    console.error("Session destruction error:", error);
                    return res.status(500).send("Something went wrong.");
                }

                res.clearCookie("connect.sid");

                return res.sendFile(
                    path.join(__dirname, "Public", "pages", "html", "Login.html")
                );
            });
        }

        // No session: show login page
        return res.sendFile(
            path.join(__dirname, "Public", "pages", "html", "Login.html")
        );

    } catch (error) {
        console.error("Login page error:", error);
        return res.status(500).send("Something went wrong.");
    }
});
// Forgot Password
app.get("/forgot-password", (req, res) => {
    res.sendFile(
        path.join(
            __dirname,
            "Public",
            "pages",
            "html",
            "forgot-password.html"
        )
    );
});

// Reset Password
app.get("/reset-password/:token", (req, res) => {
    res.sendFile(
        path.join(
            __dirname,
            "Public",
            "pages",
            "html",
            "reset-password.html"
        )
    );
});

// ==================================
// PROTECTED DASHBOARD PAGES
// ==================================

// Dashboard
app.get("/dashboard.html", requireAuth, (req, res) => {
    res.sendFile(
        path.join(__dirname, "Public", "pages", "html", "dashboard.html")
    );
});

// Upload Documents
app.get("/UploadDocuments.html", requireAuth, (req, res) => {
    res.sendFile(
        path.join(
            __dirname,
            "Public",
            "pages",
            "html",
            "UploadDocuments.html"
        )
    );
});

// Reminders
app.get("/Reminders.html", requireAuth, (req, res) => {
    res.sendFile(
        path.join(__dirname, "Public", "pages", "html", "Reminders.html")
    );
});

// My Products
app.get("/My products.html", requireAuth, (req, res) => {
    res.sendFile(
        path.join(__dirname, "Public", "pages", "html", "My products.html")
    );
});

// Search and Filter
app.get("/search and filter.html", requireAuth, (req, res) => {
    res.sendFile(
        path.join(
            __dirname,
            "Public",
            "pages",
            "html",
            "search and filter.html"
        )
    );
});

// Logout confirmation page
app.get("/logout", requireAuth, (req, res) => {
    res.sendFile(
        path.join(__dirname, "Public", "pages", "html", "logout.html")
    );
});

// ==================================
// CONNECT TO MONGODB AND START SERVER
// ==================================

const PORT = process.env.PORT || 5000;

async function startServer() {
    try {
        await mongoose.connect(process.env.MONGO_URI);

        console.log("MongoDB Atlas connected successfully!");

        app.listen(PORT, () => {
            console.log(`Server running at http://localhost:${PORT}`);
        });

    } catch (error) {
        console.error("Server startup failed:", error.message);
        process.exit(1);
    }
}

startServer();
