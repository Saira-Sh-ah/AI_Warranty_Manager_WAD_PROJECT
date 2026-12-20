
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
import productRoutes from "./routes/productRoutes.js";

// Routes for uploading documents and extracting product information
import documentRoutes from "./routes/uploadRoutes.js";

dotenv.config();

const app = express();

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

// ==================================
// MIDDLEWARE
// ==================================

// Read incoming JSON and form data
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

// ==================================
// STATIC FILES
// ==================================

// Serve frontend HTML, CSS and JavaScript files
app.use(
    "/pages",
    express.static(path.join(__dirname, "Public", "pages"))
);

// Serve images and other assets
app.use(
    "/assets",
    express.static(path.join(__dirname, "Public", "assets"))
);

// Serve shared header, sidebar, footer and chatbot files
// Files are stored inside Public/shared/
app.use(
    "/shared",
    express.static(path.join(__dirname, "Public", "shared"))
);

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

// ==================================
// BACKEND API ROUTES
// ==================================

// Authentication API routes
app.use("/api/auth", authRoutes);

// Document upload, AI extraction and product management routes
app.use("/documents", documentRoutes);

// Dashboard API routes
app.use("/dashboard", dashboardRoutes);

// AI Chatbot API route
app.use("/api/chat", chatRoutes);

// My Products and Search & Filter API routes
app.use("/api/products", productRoutes);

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

// Dashboard page
app.get("/dashboard.html", (req, res) => {
    res.sendFile(
        path.join(__dirname, "Public", "pages", "html", "dashboard.html")
    );
});

// Upload Documents page
app.get("/UploadDocuments.html", (req, res) => {
    res.sendFile(
        path.join(__dirname, "Public", "pages", "html", "UploadDocuments.html")
    );
});

// Reminders page
app.get("/Reminders.html", (req, res) => {
    res.sendFile(
        path.join(__dirname, "Public", "pages", "html", "Reminders.html")
    );
});

// My Products page
app.get("/my-products", (req, res) => {
    res.sendFile(
        path.join(__dirname, "Public", "pages", "html", "My products.html")
    );
});

// Search and Filter page
app.get("/search-filter", (req, res) => {
    res.sendFile(
        path.join(__dirname, "Public", "pages", "html", "search and filter.html")
    );
});

// ==================================
// CONNECT TO MONGODB AND START SERVER
// ==================================

const PORT = process.env.PORT || 5000;

async function startServer() {
    try {
        // Connect to MongoDB Atlas
        await mongoose.connect(process.env.MONGO_URI);

        console.log("MongoDB Atlas connected successfully!");

        // Start server after successful database connection
        app.listen(PORT, () => {
            console.log(`Server running at http://localhost:${PORT}`);
        });

    } catch (error) {
        console.error("Server startup failed:", error.message);
        process.exit(1);
    }
}

startServer();
