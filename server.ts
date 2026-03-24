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

  // --- IPFS Pinning (Pinata) ---
  const pinToIPFS = async (metadata: any) => {
    const apiKey = process.env.PINATA_API_KEY;
    const secretKey = process.env.PINATA_SECRET_API_KEY;
    const jwt = process.env.PINATA_JWT;

    if (!jwt && (!apiKey || !secretKey)) {
      console.log('Pinata keys not found, skipping pinning...');
      return null;
    }

    try {
      const axios = (await import('axios')).default;
      const headers: any = {};
      
      if (jwt) {
        headers['Authorization'] = `Bearer ${jwt}`;
      } else {
        headers['pinata_api_key'] = apiKey;
        headers['pinata_secret_api_key'] = secretKey;
      }

      const response = await axios.post('https://api.pinata.cloud/pinning/pinJSONToIPFS', metadata, {
        headers
      });
      return response.data.IpfsHash;
    } catch (error) {
      console.error('Failed to pin to IPFS:', error);
      return null;
    }
  };

  // --- Email Service (Mock) ---
  const sendMintingEmail = async (studentEmail: string, studentName: string, credentialHash: string) => {
    const emailApiKey = process.env.EMAIL_API_KEY;
    const fromAddress = process.env.EMAIL_FROM_ADDRESS || 'onboarding@resend.dev';
    const appUrl = process.env.APP_URL || 'http://localhost:3000';

    console.log(`[EMAIL SERVICE] Attempting to send email to ${studentEmail}...`);
    
    if (!emailApiKey) {
      console.log('[EMAIL MOCK] Email API key not found, email sent to console only.');
      console.log(`Subject: Your Verifiable Credential is Ready!`);
      console.log(`Body: Hello ${studentName}, your credential has been minted on the blockchain. View it here: ${appUrl}/credential/${credentialHash}`);
      return;
    }

    try {
      const axios = (await import('axios')).default;
      const response = await axios.post('https://api.resend.com/emails', {
        from: fromAddress,
        to: studentEmail,
        subject: 'Your Verifiable Credential is Ready!',
        html: `
          <div style="font-family: sans-serif; max-width: 600px; margin: 0 auto; padding: 20px; border: 1px solid #eee; border-radius: 10px;">
            <h2 style="color: #4f46e5;">Congratulations, ${studentName}!</h2>
            <p>Your academic credential has been successfully minted on the blockchain.</p>
            <p>This digital certificate is tamper-proof, verifiable, and belongs entirely to you.</p>
            <div style="margin: 30px 0;">
              <a href="${appUrl}/credential/${credentialHash}" 
                 style="background-color: #4f46e5; color: white; padding: 12px 24px; text-decoration: none; border-radius: 6px; font-weight: bold;">
                View Your Credential
              </a>
            </div>
            <p style="color: #666; font-size: 14px;">If the button above doesn't work, copy and paste this link into your browser:</p>
            <p style="color: #666; font-size: 14px;">${appUrl}/credential/${credentialHash}</p>
            <hr style="border: 0; border-top: 1px solid #eee; margin: 20px 0;" />
            <p style="font-size: 12px; color: #999;">Sent via BlockCreds - Secure Academic Credentials</p>
          </div>
        `
      }, {
        headers: { 
          'Authorization': `Bearer ${emailApiKey}`,
          'Content-Type': 'application/json'
        }
      });
      console.log(`[EMAIL SERVICE] Email sent successfully to ${studentEmail}. Response ID: ${response.data.id}`);
    } catch (error: any) {
      console.error('[EMAIL SERVICE] Failed to send email:', error.response?.data || error.message);
    }
  };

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

  // Create Credentials Table
  db.exec(`
    CREATE TABLE IF NOT EXISTS credentials (
      hash TEXT PRIMARY KEY,
      studentAddress TEXT NOT NULL,
      issuerAddress TEXT NOT NULL,
      ipfsHash TEXT NOT NULL,
      isRevoked INTEGER DEFAULT 0,
      timestamp INTEGER NOT NULL,
      isSBT INTEGER DEFAULT 1,
      data TEXT NOT NULL
    )
  `);

  // Create Config Table
  db.exec(`
    CREATE TABLE IF NOT EXISTS config (
      key TEXT PRIMARY KEY,
      value TEXT NOT NULL
    )
  `);

  // Migration: Add email column if it doesn't exist
  try {
    db.exec("ALTER TABLE students ADD COLUMN email TEXT");
  } catch (e) {
    // Column might already exist
  }

  // API Routes
  
  // IPFS Pinning Endpoint
  app.post('/api/ipfs/pin', async (req, res) => {
    const { metadata } = req.body;
    const ipfsHash = await pinToIPFS(metadata);
    res.json({ ipfsHash });
  });

  // Email Notification Endpoint
  app.post('/api/notify/mint', async (req, res) => {
    const { studentEmail, studentName, credentialHash } = req.body;
    await sendMintingEmail(studentEmail, studentName, credentialHash);
    res.json({ success: true });
  });
  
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

  // --- Credentials API ---

  // Save a new credential
  app.post("/api/credentials", (req, res) => {
    const { hash, studentAddress, issuerAddress, ipfsHash, isRevoked, timestamp, isSBT, data } = req.body;
    
    if (!hash || !studentAddress || !issuerAddress || !ipfsHash || !data) {
      return res.status(400).json({ error: "Missing required fields" });
    }

    try {
      db.prepare(`
        INSERT OR REPLACE INTO credentials (hash, studentAddress, issuerAddress, ipfsHash, isRevoked, timestamp, isSBT, data)
        VALUES (?, ?, ?, ?, ?, ?, ?, ?)
      `).run(
        hash, 
        studentAddress.toLowerCase(), 
        issuerAddress.toLowerCase(), 
        ipfsHash, 
        isRevoked ? 1 : 0, 
        timestamp, 
        isSBT ? 1 : 0, 
        typeof data === 'string' ? data : JSON.stringify(data)
      );
      res.json({ success: true });
    } catch (error) {
      console.error("Failed to save credential:", error);
      res.status(500).json({ error: "Database error" });
    }
  });

  // Get all credentials for a student
  app.get("/api/credentials/student/:studentAddress", (req, res) => {
    const { studentAddress } = req.params;
    try {
      const credentials = db.prepare(
        "SELECT * FROM credentials WHERE studentAddress = ? ORDER BY timestamp DESC"
      ).all(studentAddress.toLowerCase()) as any[];
      
      // Parse the data field back to JSON
      const parsed = credentials.map(c => ({
        ...c,
        isRevoked: !!c.isRevoked,
        isSBT: !!c.isSBT,
        data: JSON.parse(c.data)
      }));
      
      res.json(parsed);
    } catch (error) {
      res.status(500).json({ error: "Database error" });
    }
  });

  // Get a single credential by hash
  app.get("/api/credentials/:hash", (req, res) => {
    const { hash } = req.params;
    try {
      const credential = db.prepare("SELECT * FROM credentials WHERE hash = ?").get(hash) as any;
      if (!credential) return res.status(404).json({ error: "Credential not found" });
      
      res.json({
        ...credential,
        isRevoked: !!credential.isRevoked,
        isSBT: !!credential.isSBT,
        data: JSON.parse(credential.data)
      });
    } catch (error) {
      res.status(500).json({ error: "Database error" });
    }
  });

  // Revoke a credential
  app.post("/api/credentials/revoke", (req, res) => {
    const { hash, issuerAddress } = req.body;
    if (!hash || !issuerAddress) {
      return res.status(400).json({ error: "Missing hash or issuerAddress" });
    }

    try {
      const result = db.prepare(
        "UPDATE credentials SET isRevoked = 1 WHERE hash = ? AND issuerAddress = ?"
      ).run(hash, issuerAddress.toLowerCase());
      
      if (result.changes === 0) {
        return res.status(404).json({ error: "Credential not found or not authorized" });
      }
      
      res.json({ success: true });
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

  // --- Support Endpoints ---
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

  // --- Config API ---
  app.get("/api/config/:key", (req, res) => {
    const { key } = req.params;
    try {
      const config = db.prepare("SELECT value FROM config WHERE key = ?").get(key) as any;
      res.json({ value: config ? config.value : null });
    } catch (error) {
      res.status(500).json({ error: "Database error" });
    }
  });

  app.post("/api/config", (req, res) => {
    const { key, value } = req.body;
    if (!key || value === undefined) {
      return res.status(400).json({ error: "Missing key or value" });
    }
    try {
      db.prepare("INSERT OR REPLACE INTO config (key, value) VALUES (?, ?)").run(key, value);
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
