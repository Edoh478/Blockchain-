# Blockchain-Based Academic Credential Verification System

## 🎓 Project Overview
This project is a decentralized application (dApp) designed to revolutionize how academic credentials (degrees, diplomas, transcripts) are issued, stored, and verified. By leveraging **Blockchain Technology** and **IPFS**, the system eliminates credential fraud and provides a tamper-proof, permanent record of academic achievements.

## 🚀 Key Features

### 1. Decentralized Issuance
Universities (Issuers) can "mint" academic credentials directly onto the blockchain. Each credential is cryptographically signed, ensuring its authenticity.

### 2. Full-Stack SQL Student Management
Unlike basic blockchain demos, this system includes a **Full-Stack SQL Backend (SQLite)**. 
- **Internal Reference IDs:** Link blockchain records to private university databases.
- **Multi-tenancy:** Each university manages its own private student records securely.
- **XAMPP-style SQL:** Uses standard relational database logic for student management.

### 3. IPFS Decentralized Storage
The actual certificate data (metadata) is stored on **IPFS (InterPlanetary File System)**. This ensures that the data is permanent and cannot be deleted or altered by any central authority.

### 4. Instant Verification
- **QR Code Integration:** Every certificate has a unique QR code.
- **One-Click Verify:** Anyone can verify a degree in seconds without contacting the university.
- **Cryptographic Proof:** The system checks the blockchain to confirm the issuer's signature and the record's validity.

### 5. Certificate Designer
Issuers can customize the look and feel of their certificates, including logos, colors, and layout, directly within the dashboard.

---

## 🛠 Technology Stack

### Frontend
- **React 19 & TypeScript:** For a robust, type-safe user interface.
- **Tailwind CSS:** Modern, responsive styling.
- **Lucide Icons & Framer Motion:** For a professional, interactive UI/UX.

### Backend (The "XAMPP-Replacement")
- **Node.js & Express:** Handling the API layer.
- **SQLite:** A relational SQL database for internal student records and reference IDs.
- **Multi-tenant Logic:** Ensuring data privacy between different institutions.

### Blockchain & Web3
- **Solidity:** Smart contracts for the core logic.
- **Ethers.js:** For interacting with the blockchain from the frontend.
- **IPFS:** For decentralized metadata storage.

---

## 👥 User Roles

### 🏛 University (Issuer)
- Register the institution on the blockchain.
- Manage internal student records in the SQL database.
- Issue, manage, and revoke credentials.
- View audit logs of all issuance activities.

### 🎓 Student (Receiver)
- Create a professional profile.
- View and share issued credentials.
- Download certificates for job applications.

### 🔍 Public (Verifier)
- Scan QR codes to verify authenticity.
- Search by wallet address or certificate hash.
- View the "Chain of Trust" from the university to the student.

---

## 🛡 Security Features
- **Immutable Records:** Once issued, a degree cannot be changed.
- **Revocation System:** Universities can mark a degree as "Revoked" if needed (e.g., for academic dishonesty).
- **SQL Row-Level Security:** Student records are isolated by the issuer's wallet address.
- **Cryptographic Signatures:** Only authorized institutions can issue degrees from their registered addresses.

---

## 📝 Final Year Project Note
This project demonstrates a complete **Full-Stack Web3 Architecture**. It solves the real-world problem of "Degree Mills" and fraudulent qualifications by replacing trust in paper with trust in mathematics and decentralized networks.
