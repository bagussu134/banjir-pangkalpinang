import "dotenv/config";
import bcrypt from "bcrypt";
import pool from "./src/db.js";

const email = "bagussu134@gmail.com";
const password = process.env.ADMIN_PASSWORD;

if (!password || password.length < 8) {
  console.error("Atur ADMIN_PASSWORD (minimal 8 karakter) di backend/.env sebelum menjalankan npm run seed:admin.");
  process.exitCode = 1;
} else {
  try {
    const hash = await bcrypt.hash(password, 12);
    await pool.execute(
      "INSERT INTO users (full_name, email, password_hash, role) VALUES (?, ?, ?, 'admin') ON DUPLICATE KEY UPDATE password_hash = VALUES(password_hash), role = 'admin'",
      ["bagus", email, hash],
    );
    console.log(`Akun admin ${email} berhasil dibuat atau diperbarui.`);
  } catch (error) {
    console.error("Gagal membuat akun admin:", error.message);
    process.exitCode = 1;
  } finally {
    await pool.end();
  }
}
