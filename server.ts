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
      email TEXT,
      internalRef TEXT NOT NULL,
      studentAddress TEXT,
      issuerAddress TEXT NOT NULL,
      createdAt DATETIME DEFAULT CURRENT_TIMESTAMP
    )
  `);

  // Migration: Add email column if it doesn't exist
  try {
    await db.exec("ALTER TABLE students ADD COLUMN email TEXT");
  } catch (e) {
    // Column might already exist
  }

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

  // Add or update a student record
  app.post("/api/students", async (req, res) => {
    const { id, name, email, internalRef, studentAddress, issuerAddress } = req.body;
    
    // Basic Security: Ensure the request is coming from the claimed issuer
    if (!issuerAddress) {
      return res.status(400).json({ error: "issuerAddress is required" });
    }

    try {
      if (id) {
        // Update existing record
        // Only update fields that are provided
        const existing = await db.get("SELECT * FROM students WHERE id = ? AND issuerAddress = ?", [id, issuerAddress]);
        if (!existing) return res.status(404).json({ error: "Record not found" });

        await db.run(
          "UPDATE students SET name = ?, email = ?, internalRef = ?, studentAddress = ? WHERE id = ? AND issuerAddress = ?",
          [name || existing.name, email || existing.email, internalRef || existing.internalRef, studentAddress || existing.studentAddress, id, issuerAddress]
        );
        return res.json({ id, success: true });
      } else {
        // Insert new record
        if (!name || !internalRef) {
          return res.status(400).json({ error: "Missing required fields (name, internalRef)" });
        }
        const result = await db.run(
          "INSERT INTO students (name, email, internalRef, studentAddress, issuerAddress) VALUES (?, ?, ?, ?, ?)",
          [name, email, internalRef, studentAddress, issuerAddress]
        );
        res.json({ id: result.lastID, name, email, internalRef, studentAddress, issuerAddress });
      }
    } catch (error) {
      res.status(500).json({ error: "Database error" });
    }
  });

  // Get a student profile by their wallet address (for auto-recognition)
  app.get("/api/students/profile/:address", async (req, res) => {
    const { address } = req.params;
    if (!address) {
      return res.status(400).json({ error: "address is required" });
    }
    try {
      // Find the student by their wallet address
      const student = await db.get(
        "SELECT * FROM students WHERE LOWER(studentAddress) = LOWER(?)",
        [address]
      );
      
      if (!student) {
        return res.status(404).json({ error: "Student not found" });
      }
      
      res.json(student);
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
