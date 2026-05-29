require('dotenv').config();
const bcrypt = require('bcryptjs');
const { pool } = require('../config/db');

const USERS = [
  { username: 'bhuvana', password: 'Admin@123', role: 'admin',     edit: true },
  { username: 'ganesh',  password: 'Admin@123', role: 'team_lead', edit: true },
  { username: 'sijin',   password: 'Admin@123', role: 'team_lead', edit: true },
  { username: 'jagdish', password: 'Pass@123',  role: 'team_lead', edit: false },
  { username: 'karthik', password: 'Pass@123',  role: 'employee',  edit: false },
  { username: 'deeksha', password: 'Pass@123',  role: 'team_lead', edit: false },
];

async function seed() {
  console.log('🌱 Seeding users...');
  for (const u of USERS) {
    const hash = await bcrypt.hash(u.password, 10);
    const [roles] = await pool.query(`SELECT id FROM roles WHERE name = ?`, [u.role]);
    const roleId = roles[0]?.id;
    if (!roleId) { console.error(`Role not found: ${u.role}`); continue; }
    await pool.query(
      `INSERT INTO users (username, password_hash, role_id, is_edit_authorized)
       VALUES (?, ?, ?, ?)
       ON DUPLICATE KEY UPDATE password_hash=VALUES(password_hash), is_edit_authorized=VALUES(is_edit_authorized)`,
      [u.username, hash, roleId, u.edit]
    );
    console.log(`  ✅ ${u.username} (${u.role}) — password: ${u.password}`);
  }
  console.log('\n✨ Seed complete!');
  process.exit(0);
}

seed().catch(err => { console.error(err); process.exit(1); });
