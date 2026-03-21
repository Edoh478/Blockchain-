import express from "express";
import { createServer as createViteServer } from "vite";
import path from "path";
import { fileURLToPath } from "url";
import sqlite3 from "sqlite3";
import { open } from "sqlite";
import cors from "cors";

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

async function startServer() {
  const app = express();
  const PORT = 3000;

  app.use(express.json());
  app.use(cors());

  // Initialize SQLite Database
  const db = await open({
    filename: "./database.sqlite",
    driver: sqlite3.Database,
  });

  // Create Students Table (The "XAMPP-like" table)
  await db.exec(`
    CREATE TABLE IF NOT EXISTS students (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      name TEXT NOT NULL,
      internalRef TEXT NOT NULL,
      studentAddress TEXT,
      issuerAddress TEXT NOT NULL,
      createdAt DATETIME DEFAULT CURRENT_TIMESTAMP
    )
  `);

  // API Routes
  
  // Get all students for a specific issuer
  app.get("/api/students", async (req, res) => {
    const { issuerAddress } = req.query;
    if (!issuerAddress) {
      return res.status(400).json({ error: "issuerAddress is required" });
    }
    try {
      const students = await db.all(
        "SELECT * FROM students WHERE issuerAddress = ? ORDER BY createdAt DESC",
        [issuerAddress]
      );
      res.json(students);
    } catch (error) {
      res.status(500).json({ error: "Database error" });
    }
  });

  // Add a new student record
  app.post("/api/students", async (req, res) => {
    const { name, internalRef, studentAddress, issuerAddress } = req.body;
    
    // Basic Security: Ensure the request is coming from the claimed issuer
    // In a real app, we would verify a cryptographic signature here.
    if (!name || !internalRef || !issuerAddress) {
      return res.status(400).json({ error: "Missing required fields" });
    }

    try {
      const result = await db.run(
        "INSERT INTO students (name, internalRef, studentAddress, issuerAddress) VALUES (?, ?, ?, ?)",
        [name, internalRef, studentAddress, issuerAddress]
      );
      res.json({ id: result.lastID, name, internalRef, studentAddress, issuerAddress });
    } catch (error) {
      res.status(500).json({ error: "Database error" });
    }
  });

  // Delete a student record
  app.delete("/api/students/:id", async (req, res) => {
    const { id } = req.params;
    const { issuerAddress } = req.query;

    if (!issuerAddress) {
      return res.status(400).json({ error: "issuerAddress is required for security verification" });
    }

    try {
      // Security: Only allow the issuer who created the record to delete it
      const result = await db.run(
        "DELETE FROM students WHERE id = ? AND issuerAddress = ?",
        [id, issuerAddress]
      );
      
      if (result.changes === 0) {
        return res.status(403).json({ error: "Unauthorized or record not found" });
      }
      
      res.json({ success: true });
    } catch (error) {
      res.status(500).json({ error: "Database error" });
    }
  });

  // Vite middleware for development
  if (process.env.NODE_ENV !== "production") {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: "spa",
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.join(process.cwd(), "dist");
    app.use(express.static(distPath));
    app.get("*", (req, res) => {
      res.sendFile(path.join(distPath, "index.html"));
    });
  }

  app.listen(PORT, "0.0.0.0", () => {
    console.log(`Server running on http://localhost:${PORT}`);
    console.log(`SQL Database initialized: ./database.sqlite`);
  });
}

startServer();
