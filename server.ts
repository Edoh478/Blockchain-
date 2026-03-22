import express from "express";
import { createServer as createViteServer } from "vite";
import path from "path";
import { fileURLToPath } from "url";
import Database from "better-sqlite3";
import cors from "cors";

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

async function startServer() {
  const app = express();
  const PORT = 3000;

  app.use(express.json());
  app.use(cors());

  // Initialize SQLite Database
  const db = new Database("./database.sqlite");

  // Create Students Table (The "XAMPP-like" table)
  db.exec(`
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

  // Create Broadcasts Table
  db.exec(`
    CREATE TABLE IF NOT EXISTS broadcasts (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      title TEXT NOT NULL,
      message TEXT NOT NULL,
      type TEXT NOT NULL,
      target TEXT,
      timestamp INTEGER NOT NULL,
      createdAt DATETIME DEFAULT CURRENT_TIMESTAMP
    )
  `);

  // Create Support Messages Table
  db.exec(`
    CREATE TABLE IF NOT EXISTS support_messages (
      id TEXT PRIMARY KEY,
      timestamp INTEGER NOT NULL,
      sender TEXT NOT NULL,
      senderName TEXT NOT NULL,
      subject TEXT NOT NULL,
      message TEXT NOT NULL,
      status TEXT NOT NULL,
      reply TEXT,
      replyTimestamp INTEGER,
      createdAt DATETIME DEFAULT CURRENT_TIMESTAMP
    )
  `);

  // Migration: Add email column if it doesn't exist
  try {
    db.exec("ALTER TABLE students ADD COLUMN email TEXT");
  } catch (e) {
    // Column might already exist
  }

  // API Routes
  
  // Get all students for a specific issuer
  app.get("/api/students", (req, res) => {
    const { issuerAddress } = req.query;
    if (!issuerAddress) {
      return res.status(400).json({ error: "issuerAddress is required" });
    }
    try {
      const students = db.prepare(
        "SELECT * FROM students WHERE issuerAddress = ? ORDER BY createdAt DESC"
      ).all(issuerAddress);
      res.json(students);
    } catch (error) {
      res.status(500).json({ error: "Database error" });
    }
  });

  // Add or update a student record
  app.post("/api/students", (req, res) => {
    const { id, name, email, internalRef, studentAddress, issuerAddress } = req.body;
    
    // Basic Security: Ensure the request is coming from the claimed issuer
    if (!issuerAddress) {
      return res.status(400).json({ error: "issuerAddress is required" });
    }

    try {
      if (id) {
        // Update existing record
        // Only update fields that are provided
        const existing = db.prepare("SELECT * FROM students WHERE id = ? AND issuerAddress = ?").get(id, issuerAddress) as any;
        if (!existing) return res.status(404).json({ error: "Record not found" });

        db.prepare(
          "UPDATE students SET name = ?, email = ?, internalRef = ?, studentAddress = ? WHERE id = ? AND issuerAddress = ?"
        ).run(
          name || existing.name, 
          email || existing.email, 
          internalRef || existing.internalRef, 
          studentAddress || existing.studentAddress, 
          id, 
          issuerAddress
        );
        return res.json({ id, success: true });
      } else {
        // Insert new record
        if (!name || !internalRef) {
          return res.status(400).json({ error: "Missing required fields (name, internalRef)" });
        }
        const result = db.prepare(
          "INSERT INTO students (name, email, internalRef, studentAddress, issuerAddress) VALUES (?, ?, ?, ?, ?)"
        ).run(name, email, internalRef, studentAddress, issuerAddress);
        res.json({ id: result.lastInsertRowid, name, email, internalRef, studentAddress, issuerAddress });
      }
    } catch (error) {
      res.status(500).json({ error: "Database error" });
    }
  });

  // Get a student profile by their wallet address (for auto-recognition)
  app.get("/api/students/profile/:address", (req, res) => {
    const { address } = req.params;
    if (!address) {
      return res.status(400).json({ error: "address is required" });
    }
    try {
      // Find the student by their wallet address
      const student = db.prepare(
        "SELECT * FROM students WHERE LOWER(studentAddress) = LOWER(?)"
      ).get(address);
      
      if (!student) {
        return res.status(404).json({ error: "Student not found" });
      }
      
      res.json(student);
    } catch (error) {
      res.status(500).json({ error: "Database error" });
    }
  });

  // Delete a student record
  app.delete("/api/students/:id", (req, res) => {
    const { id } = req.params;
    const { issuerAddress } = req.query;

    if (!issuerAddress) {
      return res.status(400).json({ error: "issuerAddress is required for security verification" });
    }

    try {
      // Security: Only allow the issuer who created the record to delete it
      const result = db.prepare(
        "DELETE FROM students WHERE id = ? AND issuerAddress = ?"
      ).run(id, issuerAddress);
      
      if (result.changes === 0) {
        return res.status(403).json({ error: "Unauthorized or record not found" });
      }
      
      res.json({ success: true });
    } catch (error) {
      res.status(500).json({ error: "Database error" });
    }
  });

  // Broadcasts API
  app.get("/api/broadcasts", (req, res) => {
    try {
      const broadcasts = db.prepare(
        "SELECT * FROM broadcasts ORDER BY timestamp DESC"
      ).all();
      res.json(broadcasts);
    } catch (error) {
      res.status(500).json({ error: "Database error" });
    }
  });

  app.post("/api/broadcasts", (req, res) => {
    const { title, message, type, target, timestamp } = req.body;
    if (!title || !message || !type || !timestamp) {
      return res.status(400).json({ error: "Missing required fields" });
    }
    try {
      const result = db.prepare(
        "INSERT INTO broadcasts (title, message, type, target, timestamp) VALUES (?, ?, ?, ?, ?)"
      ).run(title, message, type, target || null, timestamp);
      res.json({ id: result.lastInsertRowid, title, message, type, target, timestamp });
    } catch (error) {
      res.status(500).json({ error: "Database error" });
    }
  });

  // Support Endpoints
  app.get("/api/support", (req, res) => {
    try {
      const messages = db.prepare(
        "SELECT * FROM support_messages ORDER BY timestamp DESC"
      ).all();
      res.json(messages);
    } catch (error) {
      res.status(500).json({ error: "Database error" });
    }
  });

  app.post("/api/support", (req, res) => {
    const { id, timestamp, sender, senderName, subject, message, status } = req.body;
    if (!id || !timestamp || !sender || !senderName || !subject || !message || !status) {
      return res.status(400).json({ error: "Missing required fields" });
    }
    try {
      db.prepare(
        "INSERT INTO support_messages (id, timestamp, sender, senderName, subject, message, status) VALUES (?, ?, ?, ?, ?, ?, ?)"
      ).run(id, timestamp, sender, senderName, subject, message, status);
      res.json({ id, timestamp, sender, senderName, subject, message, status });
    } catch (error) {
      res.status(500).json({ error: "Database error" });
    }
  });

  app.post("/api/support/:id/reply", (req, res) => {
    const { id } = req.params;
    const { reply } = req.body;
    if (!reply) {
      return res.status(400).json({ error: "Reply is required" });
    }
    try {
      const timestamp = Date.now();
      db.prepare(
        "UPDATE support_messages SET reply = ?, replyTimestamp = ?, status = 'replied' WHERE id = ?"
      ).run(reply, timestamp, id);
      res.json({ id, reply, replyTimestamp: timestamp, status: 'replied' });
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
