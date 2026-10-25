import express from "express";
import { createServer as createViteServer } from "vite";
import path from "path";
import { fileURLToPath } from "url";
import cors from "cors";
import "dotenv/config";
import { db, initDatabase, describeDatabase, isDuplicateKeyError } from "./db.ts";

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

// Process-level error handlers
process.on('uncaughtException', (err) => {
  console.error('Uncaught Exception:', err);
});

process.on('unhandledRejection', (reason, promise) => {
  console.error('Unhandled Rejection at:', promise, 'reason:', reason);
});

async function startServer() {
  const app = express();
  const PORT = 3000;

  app.use(express.json({ limit: '50mb' }));
  app.use(express.urlencoded({ limit: '50mb', extended: true }));
  app.use(cors());

  app.get("/api/health", (req, res) => {
    res.json({ status: "ok", timestamp: Date.now() });
  });

  // Error logging middleware
  app.use((req, res, next) => {
    console.log(`${req.method} ${req.url}`);
    next();
  });

  // Initialize the MySQL / MariaDB database (XAMPP).
  // The database and all tables are created automatically on first run.
  await initDatabase();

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
  app.get("/api/students", async (req, res) => {
    const { issuerAddress } = req.query;
    if (!issuerAddress) {
      return res.status(400).json({ error: "issuerAddress is required" });
    }
    try {
      const students = await db.prepare(
        "SELECT * FROM students WHERE issuerAddress = ? ORDER BY createdAt DESC"
      ).all(issuerAddress);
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
        const existing = await db.prepare("SELECT * FROM students WHERE id = ? AND issuerAddress = ?").get(id, issuerAddress) as any;
        if (!existing) return res.status(404).json({ error: "Record not found" });

        await db.prepare(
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
        const result = await db.prepare(
          "INSERT INTO students (name, email, internalRef, studentAddress, issuerAddress) VALUES (?, ?, ?, ?, ?)"
        ).run(name, email, internalRef, studentAddress, issuerAddress);
        res.json({ id: result.lastInsertRowid, name, email, internalRef, studentAddress, issuerAddress });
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
      const student = await db.prepare(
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
  app.post("/api/credentials", async (req, res) => {
    const { hash, studentAddress, issuerAddress, ipfsHash, isRevoked, timestamp, isSBT, data } = req.body;
    
    if (!hash || !studentAddress || !issuerAddress || !ipfsHash || !data) {
      return res.status(400).json({ error: "Missing required fields" });
    }

    try {
      await db.prepare(`
        REPLACE INTO credentials (hash, studentAddress, issuerAddress, ipfsHash, isRevoked, timestamp, isSBT, data)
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
  app.get("/api/credentials/student/:studentAddress", async (req, res) => {
    const { studentAddress } = req.params;
    try {
      const credentials = await db.prepare(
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

  // List credentials (read-only, consumed by the Credential Risk Analyzer)
  app.get("/api/credentials", async (req, res) => {
    const { issuerAddress, studentAddress } = req.query;
    const limit = Math.min(Math.max(parseInt(String(req.query.limit ?? "500"), 10) || 500, 1), 2000);
    const offset = Math.max(parseInt(String(req.query.offset ?? "0"), 10) || 0, 0);

    try {
      const clauses: string[] = [];
      const params: any[] = [];
      if (issuerAddress) {
        clauses.push("LOWER(issuerAddress) = LOWER(?)");
        params.push(String(issuerAddress));
      }
      if (studentAddress) {
        clauses.push("LOWER(studentAddress) = LOWER(?)");
        params.push(String(studentAddress));
      }
      const where = clauses.length ? ` WHERE ${clauses.join(" AND ")}` : "";
      const rows = await db
        .prepare(`SELECT * FROM credentials${where} ORDER BY timestamp DESC LIMIT ? OFFSET ?`)
        .all(...params, limit, offset) as any[];

      res.json(
        rows.map((c) => ({
          ...c,
          isRevoked: !!c.isRevoked,
          isSBT: !!c.isSBT,
          data: JSON.parse(c.data),
        }))
      );
    } catch (error) {
      console.error("Failed to list credentials:", error);
      res.status(500).json({ error: "Database error" });
    }
  });

  // Get a single credential by hash
  app.get("/api/credentials/:hash", async (req, res) => {
    const { hash } = req.params;
    try {
      const credential = await db.prepare("SELECT * FROM credentials WHERE hash = ?").get(hash) as any;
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
  app.post("/api/credentials/revoke", async (req, res) => {
    const { hash, issuerAddress } = req.body;
    if (!hash || !issuerAddress) {
      return res.status(400).json({ error: "Missing hash or issuerAddress" });
    }

    try {
      const result = await db.prepare(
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
  app.delete("/api/students/:id", async (req, res) => {
    const { id } = req.params;
    const { issuerAddress } = req.query;

    if (!issuerAddress) {
      return res.status(400).json({ error: "issuerAddress is required for security verification" });
    }

    try {
      // Security: Only allow the issuer who created the record to delete it
      const result = await db.prepare(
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
  app.get("/api/broadcasts", async (req, res) => {
    try {
      const broadcasts = await db.prepare(
        "SELECT * FROM broadcasts ORDER BY timestamp DESC"
      ).all();
      res.json(broadcasts);
    } catch (error) {
      res.status(500).json({ error: "Database error" });
    }
  });

  app.post("/api/broadcasts", async (req, res) => {
    const { title, message, type, target, timestamp } = req.body;
    if (!title || !message || !type || !timestamp) {
      return res.status(400).json({ error: "Missing required fields" });
    }
    try {
      const result = await db.prepare(
        "INSERT INTO broadcasts (title, message, type, target, timestamp) VALUES (?, ?, ?, ?, ?)"
      ).run(title, message, type, target || null, timestamp);
      res.json({ id: result.lastInsertRowid, title, message, type, target, timestamp });
    } catch (error) {
      res.status(500).json({ error: "Database error" });
    }
  });

  // --- Support Endpoints ---
  app.get("/api/support", async (req, res) => {
    try {
      const messages = await db.prepare(
        "SELECT * FROM support_messages ORDER BY timestamp DESC"
      ).all();
      res.json(messages);
    } catch (error) {
      res.status(500).json({ error: "Database error" });
    }
  });

  app.post("/api/support", async (req, res) => {
    const { id, timestamp, sender, senderName, subject, message, status } = req.body;
    if (!id || !timestamp || !sender || !senderName || !subject || !message || !status) {
      return res.status(400).json({ error: "Missing required fields" });
    }
    try {
      await db.prepare(
        "INSERT INTO support_messages (id, timestamp, sender, senderName, subject, message, status) VALUES (?, ?, ?, ?, ?, ?, ?)"
      ).run(id, timestamp, sender, senderName, subject, message, status);
      res.json({ id, timestamp, sender, senderName, subject, message, status });
    } catch (error) {
      res.status(500).json({ error: "Database error" });
    }
  });

  app.post("/api/support/:id/reply", async (req, res) => {
    const { id } = req.params;
    const { reply } = req.body;
    if (!reply) {
      return res.status(400).json({ error: "Reply is required" });
    }
    try {
      const timestamp = Date.now();
      await db.prepare(
        "UPDATE support_messages SET reply = ?, replyTimestamp = ?, status = 'replied' WHERE id = ?"
      ).run(reply, timestamp, id);
      res.json({ id, reply, replyTimestamp: timestamp, status: 'replied' });
    } catch (error) {
      res.status(500).json({ error: "Database error" });
    }
  });

  // --- Config API ---
  app.get("/api/config/:key", async (req, res) => {
    const { key } = req.params;
    try {
      const config = await db.prepare("SELECT value FROM config WHERE `key` = ?").get(key) as any;
      res.json({ value: config ? config.value : null });
    } catch (error) {
      res.status(500).json({ error: "Database error" });
    }
  });

  app.post("/api/config", async (req, res) => {
    const { key, value } = req.body;
    if (!key || value === undefined) {
      return res.status(400).json({ error: "Missing key or value" });
    }
    try {
      await db.prepare("REPLACE INTO config (`key`, value) VALUES (?, ?)").run(key, value);
      res.json({ success: true });
    } catch (error) {
      res.status(500).json({ error: "Database error" });
    }
  });

  // --- Issuers API ---
  app.get("/api/issuers", async (req, res) => {
    try {
      const issuers = await db.prepare("SELECT * FROM issuers").all() as any[];
      res.json(issuers.map(i => ({ ...i, verified: !!i.verified })));
    } catch (error) {
      res.status(500).json({ error: "Database error" });
    }
  });

  app.post("/api/issuers", async (req, res) => {
    const { address, name, email, website, verified, status, timestamp } = req.body;
    try {
      await db.prepare(`
        REPLACE INTO issuers (address, name, email, website, verified, status, timestamp)
        VALUES (?, ?, ?, ?, ?, ?, ?)
      `).run(address.toLowerCase(), name, email, website, verified ? 1 : 0, status || 'pending', timestamp);
      res.json({ success: true });
    } catch (error) {
      res.status(500).json({ error: "Database error" });
    }
  });

  app.post("/api/issuers/verify", async (req, res) => {
    const { address, verified, status } = req.body;
    try {
      if (status) {
        await db.prepare("UPDATE issuers SET status = ?, verified = ? WHERE address = ?").run(status, verified ? 1 : 0, address.toLowerCase());
      } else {
        await db.prepare("UPDATE issuers SET verified = ? WHERE address = ?").run(verified ? 1 : 0, address.toLowerCase());
      }
      res.json({ success: true });
    } catch (error) {
      res.status(500).json({ error: "Database error" });
    }
  });

  // --- Student Profiles API ---
  app.get("/api/student-profiles", async (req, res) => {
    try {
      const profiles = await db.prepare("SELECT * FROM student_profiles").all() as any[];
      res.json(profiles.map(p => ({
        ...p,
        skills: JSON.parse(p.skills || "[]"),
        registeredUniversities: JSON.parse(p.registeredUniversities || "[]"),
        verifiedByUniversities: JSON.parse(p.verifiedByUniversities || "{}")
      })));
    } catch (error) {
      res.status(500).json({ error: "Database error" });
    }
  });

  app.get("/api/student-profiles/by-slug/:slug", async (req, res) => {
    const { slug } = req.params;
    try {
      const profile = await db.prepare("SELECT * FROM student_profiles WHERE slug = ?").get(slug) as any;
      if (!profile) return res.status(404).json({ error: "Profile not found" });
      
      res.json({
        ...profile,
        skills: JSON.parse(profile.skills || "[]"),
        registeredUniversities: JSON.parse(profile.registeredUniversities || "[]"),
        verifiedByUniversities: JSON.parse(profile.verifiedByUniversities || "{}")
      });
    } catch (error) {
      res.status(500).json({ error: "Database error" });
    }
  });

  app.post("/api/student-profiles", async (req, res) => {
    const { address, name, email, studentId, slug, bio, avatarUrl, skills, registeredUniversities, verifiedByUniversities, timestamp } = req.body;
    try {
      await db.prepare(`
        REPLACE INTO student_profiles (address, name, email, studentId, slug, bio, avatarUrl, skills, registeredUniversities, verifiedByUniversities, timestamp)
        VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
      `).run(
        address.toLowerCase(), 
        name, 
        email, 
        studentId, 
        slug || null,
        bio, 
        avatarUrl, 
        JSON.stringify(skills || []), 
        JSON.stringify(registeredUniversities || []), 
        JSON.stringify(verifiedByUniversities || {}),
        timestamp
      );
      res.json({ success: true });
    } catch (error: any) {
      if (isDuplicateKeyError(error)) {
        return res.status(400).json({ error: "This username is already taken." });
      }
      res.status(500).json({ error: "Database error" });
    }
  });

  // --- Employers API ---
  app.get("/api/employers", async (req, res) => {
    try {
      const employers = await db.prepare("SELECT * FROM employers").all() as any[];
      res.json(employers.map(e => ({ ...e, verified: !!e.verified })));
    } catch (error) {
      res.status(500).json({ error: "Database error" });
    }
  });

  app.post("/api/employers", async (req, res) => {
    const { address, name, company, industry, website, verified, timestamp } = req.body;
    try {
      await db.prepare(`
        REPLACE INTO employers (address, name, company, industry, website, verified, timestamp)
        VALUES (?, ?, ?, ?, ?, ?, ?)
      `).run(address.toLowerCase(), name, company, industry, website, verified ? 1 : 0, timestamp);
      res.json({ success: true });
    } catch (error) {
      res.status(500).json({ error: "Database error" });
    }
  });

  app.post("/api/employers/verify", async (req, res) => {
    const { address, verified } = req.body;
    try {
      await db.prepare("UPDATE employers SET verified = ? WHERE address = ?").run(verified ? 1 : 0, address.toLowerCase());
      res.json({ success: true });
    } catch (error) {
      res.status(500).json({ error: "Database error" });
    }
  });

  // --- Jobs API ---
  app.get("/api/jobs", async (req, res) => {
    try {
      const jobs = await db.prepare("SELECT * FROM jobs").all() as any[];
      res.json(jobs.map(j => ({ ...j, requiredSkills: JSON.parse(j.requiredSkills || "[]") })));
    } catch (error) {
      res.status(500).json({ error: "Database error" });
    }
  });

  app.post("/api/jobs", async (req, res) => {
    const { id, employerAddress, title, department, location, type, description, requiredSkills, status, postedAt } = req.body;
    try {
      await db.prepare(`
        REPLACE INTO jobs (id, employerAddress, title, department, location, type, description, requiredSkills, status, postedAt)
        VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
      `).run(id, employerAddress.toLowerCase(), title, department, location, type, description, JSON.stringify(requiredSkills || []), status, postedAt);
      res.json({ success: true });
    } catch (error) {
      res.status(500).json({ error: "Database error" });
    }
  });

  app.post("/api/jobs/close", async (req, res) => {
    const { id } = req.body;
    try {
      await db.prepare("UPDATE jobs SET status = 'closed' WHERE id = ?").run(id);
      res.json({ success: true });
    } catch (error) {
      res.status(500).json({ error: "Database error" });
    }
  });

  // --- Verification History API ---
  app.get("/api/verifications", async (req, res) => {
    try {
      const history = await db.prepare("SELECT * FROM verification_history").all() as any[];
      res.json(history.map(h => ({ ...h, isValid: !!h.isValid })));
    } catch (error) {
      res.status(500).json({ error: "Database error" });
    }
  });

  app.post("/api/verifications", async (req, res) => {
    const { id, timestamp, hash, studentAddress, employerAddress, isValid, credentialType, achievement } = req.body;
    try {
      await db.prepare(`
        REPLACE INTO verification_history (id, timestamp, hash, studentAddress, employerAddress, isValid, credentialType, achievement)
        VALUES (?, ?, ?, ?, ?, ?, ?, ?)
      `).run(id, timestamp, hash, studentAddress.toLowerCase(), employerAddress.toLowerCase(), isValid ? 1 : 0, credentialType, achievement);
      res.json({ success: true });
    } catch (error) {
      res.status(500).json({ error: "Database error" });
    }
  });

  // --- Student Profile Update API ---
  app.post("/api/student-profiles/update", async (req, res) => {
    const { address, ...data } = req.body;
    if (!address) return res.status(400).json({ error: "Missing address" });

    try {
      const existing = await db.prepare("SELECT * FROM student_profiles WHERE address = ?").get(address.toLowerCase());
      
      if (existing) {
        const fields = Object.keys(data);
        const setClause = fields.map(f => `${f} = ?`).join(', ');
        const values = fields.map(f => {
          if (f === 'skills' || f === 'registeredUniversities' || f === 'verifiedByUniversities') {
            return JSON.stringify(data[f]);
          }
          return data[f];
        });
        
        await db.prepare(`UPDATE student_profiles SET ${setClause} WHERE address = ?`).run(...values, address.toLowerCase());
      } else {
        const fields = ['address', ...Object.keys(data)];
        const placeholders = fields.map(() => '?').join(', ');
        const values = [address.toLowerCase(), ...Object.keys(data).map(f => {
          if (f === 'skills' || f === 'registeredUniversities' || f === 'verifiedByUniversities') {
            return JSON.stringify(data[f]);
          }
          return data[f];
        })];
        
        await db.prepare(`INSERT INTO student_profiles (${fields.join(', ')}) VALUES (${placeholders})`).run(...values);
      }
      
      res.json({ success: true });
    } catch (error: any) {
      console.error("Failed to update student profile:", error);
      if (isDuplicateKeyError(error)) {
        return res.status(400).json({ error: "This username is already taken." });
      }
      res.status(500).json({ error: "Database error" });
    }
  });

  // --- Platform Settings API ---
  app.get("/api/config/platformSettings", async (req, res) => {
    try {
      const config = await db.prepare("SELECT value FROM config WHERE `key` = 'platformSettings'").get() as any;
      if (config) {
        res.json(config);
      } else {
        res.json({ value: null });
      }
    } catch (error) {
      res.status(500).json({ error: "Database error" });
    }
  });

  app.post("/api/settings", async (req, res) => {
    const settings = req.body;
    try {
      await db.prepare("REPLACE INTO config (`key`, value) VALUES ('platformSettings', ?)").run(JSON.stringify(settings));
      res.json({ success: true });
    } catch (error) {
      console.error("Failed to save platform settings:", error);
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

  // Global error handler
  app.use((err: any, req: express.Request, res: express.Response, next: express.NextFunction) => {
    console.error('Unhandled Error:', err);
    res.status(err.status || 500).json({
      error: err.message || 'Internal Server Error',
    });
  });

  app.listen(PORT, "0.0.0.0", () => {
    console.log(`Server running on http://localhost:${PORT}`);
    console.log(`MySQL (XAMPP) database ready at ${describeDatabase()}`);
  });
}

startServer();
