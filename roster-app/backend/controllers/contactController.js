const { pool } = require('../config/db');

const getAll = async (req, res) => {
  try {
    const { search, team } = req.query;
    let query = `SELECT * FROM contacts WHERE is_active = 1`;
    const params = [];
    if (search) {
      query += ` AND (contact_person_name LIKE ? OR contact_number LIKE ? OR designation LIKE ?)`;
      params.push(`%${search}%`, `%${search}%`, `%${search}%`);
    }
    if (team) { query += ` AND team = ?`; params.push(team); }
    query += ` ORDER BY contact_person_name ASC`;
    const [rows] = await pool.query(query, params);
    res.json({ success: true, data: rows });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
};

const create = async (req, res) => {
  try {
    const { contact_person_name, contact_number, team, designation, email } = req.body;
    if (!contact_person_name || !contact_number)
      return res.status(400).json({ success: false, message: 'Name and contact number required' });
    const [result] = await pool.query(
      `INSERT INTO contacts (contact_person_name, contact_number, team, designation, email) VALUES (?,?,?,?,?)`,
      [contact_person_name, contact_number, team || null, designation || null, email || null]
    );
    const [row] = await pool.query(`SELECT * FROM contacts WHERE id = ?`, [result.insertId]);
    res.status(201).json({ success: true, data: row[0], message: 'Contact added' });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
};

const update = async (req, res) => {
  try {
    const { contact_person_name, contact_number, team, designation, email } = req.body;
    await pool.query(
      `UPDATE contacts SET contact_person_name=?, contact_number=?, team=?, designation=?, email=?, updated_at=NOW() WHERE id=?`,
      [contact_person_name, contact_number, team || null, designation || null, email || null, req.params.id]
    );
    const [row] = await pool.query(`SELECT * FROM contacts WHERE id = ?`, [req.params.id]);
    res.json({ success: true, data: row[0], message: 'Contact updated' });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
};

const remove = async (req, res) => {
  try {
    await pool.query(`UPDATE contacts SET is_active = 0 WHERE id = ?`, [req.params.id]);
    res.json({ success: true, message: 'Contact deleted' });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
};

module.exports = { getAll, create, update, remove };
