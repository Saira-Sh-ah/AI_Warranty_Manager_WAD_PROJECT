
import express from "express";
import mongoose from "mongoose";
import dotenv from "dotenv";
import session from "express-session";
import MongoStore from "connect-mongo";
import path from "path";
import { fileURLToPath } from "url";

import authRoutes from "./routes/authRoutes.js";

dotenv.config();

const app = express();

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

// Read incoming JSON and form data
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

// Serve static files (CSS, JavaScript, images)
app.use(
    "/pages",
    express.static(path.join(__dirname, "Public", "pages"))
);

app.use(
    "/assets",
    express.static(path.join(__dirname, "Public", "assets"))
);

// Session configuration
app.use(
    session({
        name: "connect.sid",
        secret: process.env.SESSION_SECRET,
        resave: false,
        saveUninitialized: false,

        store: MongoStore.create({
            mongoUrl: process.env.MONGO_URI,
            collectionName: "sessions"
        }),

        cookie: {
            httpOnly: true,
            secure: process.env.NODE_ENV === "production",
            sameSite: "lax",
            maxAge: 1000 * 60 * 60 * 24
        }
    })
);

// Authentication API routes
app.use("/api/auth", authRoutes);

// ==================================
// FRONTEND PAGE ROUTES
// ==================================

// Homepage
app.get("/", (req, res) => {
    res.sendFile(
        path.join(__dirname, "Public", "pages", "html", "index.html")
    );
});

// Signup page
app.get("/signup", (req, res) => {
    res.sendFile(
        path.join(__dirname, "Public", "pages", "html", "SignUp.html")
    );
});

// Login page
app.get("/login", (req, res) => {
    res.sendFile(
        path.join(__dirname, "Public", "pages", "html", "Login.html")
    );
});

app.get("/dashboard.html", (req, res) => {
    res.sendFile(
        path.join(__dirname, "Public", "pages", "html", "dashboard.html")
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
