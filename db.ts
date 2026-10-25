import "dotenv/config";
import mysql, { type Pool, type PoolOptions, type ResultSetHeader } from "mysql2/promise";

/**
 * XAMPP (MySQL / MariaDB) data layer.
 *
 * This replaces the previous SQLite (`better-sqlite3`) setup. The database and
 * tables are created automatically on startup, so all you need is a running
 * XAMPP MySQL/MariaDB server (the defaults match a stock XAMPP install).
 *
 * Connection settings can be overridden from `.env`:
 *   DB_HOST=127.0.0.1
 *   DB_PORT=3306
 *   DB_USER=root
 *   DB_PASSWORD=
 *   DB_NAME=blockcreds
 */

export interface RunResult {
  /** Rows matched by an UPDATE/DELETE, or rows inserted. */
  changes: number;
  /** AUTO_INCREMENT id of the inserted row (0 when not applicable). */
  lastInsertRowid: number;
}

let pool: Pool | null = null;

function requirePool(): Pool {
  if (!pool) {
    throw new Error("Database not initialized. Call initDatabase() before using db.");
  }
  return pool;
}

function baseConfig(): PoolOptions {
  return {
    host: process.env.DB_HOST || "127.0.0.1",
    port: Number(process.env.DB_PORT || 3306),
    user: process.env.DB_USER || "root",
    password: process.env.DB_PASSWORD ?? "",
    charset: "utf8mb4",
  };
}

export async function initDatabase(): Promise<void> {
  const database = process.env.DB_NAME || "blockcreds";
  if (!/^[A-Za-z0-9_]+$/.test(database)) {
    throw new Error(`Invalid DB_NAME "${database}". Only letters, numbers and underscores are allowed.`);
  }

  // 1. Make sure the schema/database exists. XAMPP ships the server, not our schema.
  const bootstrap = await mysql.createConnection(baseConfig());
  try {
    await bootstrap.query(
      `CREATE DATABASE IF NOT EXISTS \`${database}\` CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci`
    );
  } finally {
    await bootstrap.end();
  }

  // 2. Open a connection pool against that database.
  pool = mysql.createPool({
    ...baseConfig(),
    database,
    waitForConnections: true,
    connectionLimit: 10,
    queueLimit: 0,
  });

  // 3. Create tables / run migrations.
  await createSchema();
}

async function createSchema(): Promise<void> {
  const tables = [
    `CREATE TABLE IF NOT EXISTS students (
      id INT AUTO_INCREMENT PRIMARY KEY,
      name VARCHAR(255) NOT NULL,
      email VARCHAR(255),
      internalRef VARCHAR(255) NOT NULL,
      studentAddress VARCHAR(255),
      issuerAddress VARCHAR(255) NOT NULL,
      createdAt DATETIME DEFAULT CURRENT_TIMESTAMP
    ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4`,

    `CREATE TABLE IF NOT EXISTS broadcasts (
      id INT AUTO_INCREMENT PRIMARY KEY,
      title VARCHAR(255) NOT NULL,
      message MEDIUMTEXT NOT NULL,
      type VARCHAR(64) NOT NULL,
      target VARCHAR(255),
      timestamp BIGINT NOT NULL,
      createdAt DATETIME DEFAULT CURRENT_TIMESTAMP
    ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4`,

    `CREATE TABLE IF NOT EXISTS support_messages (
      id VARCHAR(128) PRIMARY KEY,
      timestamp BIGINT NOT NULL,
      sender VARCHAR(255) NOT NULL,
      senderName VARCHAR(255) NOT NULL,
      subject VARCHAR(512) NOT NULL,
      message MEDIUMTEXT NOT NULL,
      status VARCHAR(32) NOT NULL,
      reply MEDIUMTEXT,
      replyTimestamp BIGINT,
      createdAt DATETIME DEFAULT CURRENT_TIMESTAMP
    ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4`,

    `CREATE TABLE IF NOT EXISTS credentials (
      hash VARCHAR(128) PRIMARY KEY,
      studentAddress VARCHAR(255) NOT NULL,
      issuerAddress VARCHAR(255) NOT NULL,
      ipfsHash VARCHAR(255) NOT NULL,
      isRevoked TINYINT DEFAULT 0,
      timestamp BIGINT NOT NULL,
      isSBT TINYINT DEFAULT 1,
      data LONGTEXT NOT NULL
    ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4`,

    `CREATE TABLE IF NOT EXISTS config (
      \`key\` VARCHAR(191) PRIMARY KEY,
      value LONGTEXT NOT NULL
    ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4`,

    `CREATE TABLE IF NOT EXISTS issuers (
      address VARCHAR(255) PRIMARY KEY,
      name VARCHAR(255) NOT NULL,
      email VARCHAR(255) NOT NULL,
      website VARCHAR(512),
      status VARCHAR(32) DEFAULT 'pending',
      verified TINYINT DEFAULT 0,
      timestamp BIGINT NOT NULL
    ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4`,

    `CREATE TABLE IF NOT EXISTS student_profiles (
      address VARCHAR(255) PRIMARY KEY,
      name VARCHAR(255) NOT NULL,
      email VARCHAR(255) NOT NULL,
      studentId VARCHAR(255),
      slug VARCHAR(191) UNIQUE,
      bio MEDIUMTEXT,
      avatarUrl MEDIUMTEXT,
      skills MEDIUMTEXT,
      registeredUniversities MEDIUMTEXT,
      verifiedByUniversities MEDIUMTEXT,
      timestamp BIGINT NOT NULL
    ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4`,

    `CREATE TABLE IF NOT EXISTS employers (
      address VARCHAR(255) PRIMARY KEY,
      name VARCHAR(255) NOT NULL,
      company VARCHAR(255) NOT NULL,
      industry VARCHAR(255),
      website VARCHAR(512),
      verified TINYINT DEFAULT 0,
      timestamp BIGINT NOT NULL
    ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4`,

    `CREATE TABLE IF NOT EXISTS jobs (
      id VARCHAR(191) PRIMARY KEY,
      employerAddress VARCHAR(255) NOT NULL,
      title VARCHAR(255) NOT NULL,
      department VARCHAR(255) NOT NULL,
      location VARCHAR(255) NOT NULL,
      type VARCHAR(64) NOT NULL,
      description MEDIUMTEXT NOT NULL,
      requiredSkills MEDIUMTEXT NOT NULL,
      postedAt BIGINT NOT NULL
    ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4`,

    `CREATE TABLE IF NOT EXISTS verification_history (
      id VARCHAR(191) PRIMARY KEY,
      timestamp BIGINT NOT NULL,
      hash VARCHAR(128) NOT NULL,
      studentAddress VARCHAR(255) NOT NULL,
      employerAddress VARCHAR(255) NOT NULL,
      isValid TINYINT NOT NULL,
      credentialType VARCHAR(128) NOT NULL,
      achievement MEDIUMTEXT NOT NULL
    ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4`,
  ];

  for (const statement of tables) {
    await requirePool().query(statement);
  }

  // Migrations for databases created by older versions of the app.
  await ensureColumn("students", "email", "email VARCHAR(255)");
  await ensureColumn("student_profiles", "slug", "slug VARCHAR(191)");
  await ensureIndex("student_profiles", "uq_student_profiles_slug", "CREATE UNIQUE INDEX uq_student_profiles_slug ON student_profiles (slug)");
}

async function ensureColumn(table: string, column: string, definition: string): Promise<void> {
  const [rows] = await requirePool().query<any[]>(
    "SELECT COUNT(*) AS c FROM information_schema.COLUMNS WHERE TABLE_SCHEMA = DATABASE() AND TABLE_NAME = ? AND COLUMN_NAME = ?",
    [table, column]
  );
  if (Number(rows[0]?.c ?? 0) === 0) {
    await requirePool().query(`ALTER TABLE \`${table}\` ADD COLUMN ${definition}`);
  }
}

async function ensureIndex(table: string, index: string, ddl: string): Promise<void> {
  const [rows] = await requirePool().query<any[]>(
    "SELECT COUNT(*) AS c FROM information_schema.STATISTICS WHERE TABLE_SCHEMA = DATABASE() AND TABLE_NAME = ? AND INDEX_NAME = ?",
    [table, index]
  );
  if (Number(rows[0]?.c ?? 0) === 0) {
    await requirePool().query(ddl);
  }
}

/** mysql2 rejects `undefined` bind values, so coerce them to NULL like SQLite did. */
function normalizeParams(args: unknown[]): unknown[] {
  return args.map((value) => (value === undefined ? null : value));
}

class Statement {
  constructor(private readonly sql: string) {}

  async get<T = any>(...args: unknown[]): Promise<T | undefined> {
    const [rows] = await requirePool().query(this.sql, normalizeParams(args));
    return (rows as T[])[0];
  }

  async all<T = any>(...args: unknown[]): Promise<T[]> {
    const [rows] = await requirePool().query(this.sql, normalizeParams(args));
    return rows as T[];
  }

  async run(...args: unknown[]): Promise<RunResult> {
    const [result] = await requirePool().query(this.sql, normalizeParams(args));
    const header = result as ResultSetHeader;
    return {
      changes: header?.affectedRows ?? 0,
      lastInsertRowid: header?.insertId ?? 0,
    };
  }
}

/**
 * Thin async facade over the MySQL pool. It mirrors the small slice of the
 * `better-sqlite3` API the server used (`db.prepare(sql).get/all/run`, `db.exec`)
 * so route handlers read almost exactly as before - just with `await`.
 */
export const db = {
  prepare: (sql: string) => new Statement(sql),
  exec: async (sql: string): Promise<void> => {
    await requirePool().query(sql);
  },
  query: (sql: string, params?: unknown[]) => requirePool().query(sql, params),
  pool: requirePool,
};

/** True when the error is a MySQL duplicate-key violation (ER_DUP_ENTRY). */
export function isDuplicateKeyError(error: any): boolean {
  return error?.code === "ER_DUP_ENTRY" || error?.errno === 1062;
}

/** Close the pool (used by one-shot scripts so the process can exit). */
export async function closeDatabase(): Promise<void> {
  if (pool) {
    const current = pool;
    pool = null;
    await current.end();
  }
}

export function describeDatabase(): string {
  const database = process.env.DB_NAME || "blockcreds";
  const host = process.env.DB_HOST || "127.0.0.1";
  const port = process.env.DB_PORT || 3306;
  return `${host}:${port}/${database}`;
}
