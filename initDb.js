// initDb.js
const fs = require("fs");
const path = require("path");
const mariadb = require("mariadb");

// --- EDIT THESE to match db.js ---
const HOST = "localhost";
const USER = "your_user";
const PASS = "your_password";
const DB   = "cinema_app";
// ----------------------------------

(async () => {
  let adminConn;
  let dbConn;

  try {
    // 1) Ensure DB exists (connect WITHOUT database)
    adminConn = await mariadb.createConnection({ host: HOST, user: USER, password: PASS });
    await adminConn.query(
      `CREATE DATABASE IF NOT EXISTS \`${DB}\` CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci`
    );
    await adminConn.end();

    // 2) Read schema and split into statements
    const schema = fs.readFileSync(path.join(__dirname, "schema.sql"), "utf8");

    // Remove lines that create/choose DB (we already did that)
    const cleaned = schema
      .split(/\r?\n/)
      .filter(line => !/^(\s*USE\s+|--|\/\*)/i.test(line)) // drop USE ... and comments
      .join("\n")
      .replace(/CREATE\s+DATABASE[\s\S]*?;/gi, ""); // drop CREATE DATABASE ... ;

    // Split by ; but keep it simple (works because our schema has one command per ;)
    const statements = cleaned
      .split(";")
      .map(s => s.trim())
      .filter(Boolean);

    // 3) Run statements against the target DB
    dbConn = await mariadb.createConnection({ host: HOST, user: USER, password: PASS, database: DB });

    for (const sql of statements) {
      await dbConn.query(sql);
    }

    console.log("✅ Database initialized from schema.sql");
    process.exit(0);
  } catch (err) {
    console.error("❌ Error initializing DB:", err);
    process.exit(1);
  } finally {
    if (dbConn) await dbConn.end().catch(() => {});
    if (adminConn) await adminConn.end().catch(() => {});
  }
})();
