const { pool } = require('../config/db');

const getAll = async (req, res) => {
  try {
    const { search, team } = req.query;
    let query = `SELECT * FROM employees WHERE is_active = 1`;
    const params = [];
    if (search) {
      query += ` AND (name LIKE ? OR employee_id LIKE ? OR email LIKE ?)`;
      params.push(`%${search}%`, `%${search}%`, `%${search}%`);
    }
    if (team) {
      query += ` AND team = ?`;
      params.push(team);
    }
    query += ` ORDER BY name ASC`;
    const [rows] = await pool.query(query, params);
    res.json({ success: true, data: rows });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
};

const getById = async (req, res) => {
  try {
    const [rows] = await pool.query(`SELECT * FROM employees WHERE id = ?`, [req.params.id]);
    if (!rows.length) return res.status(404).json({ success: false, message: 'Employee not found' });
    res.json({ success: true, data: rows[0] });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
};

const create = async (req, res) => {
  try {
    const { employee_id, name, contact_number, email, team, role } = req.body;
    if (!employee_id || !name) {
      return res.status(400).json({ success: false, message: 'Employee ID and name are required' });
    }
    const [result] = await pool.query(
      `INSERT INTO employees (employee_id, name, contact_number, email, team, role) VALUES (?,?,?,?,?,?)`,
      [employee_id, name, contact_number || null, email || null, team || null, role || null]
    );
    const [newEmp] = await pool.query(`SELECT * FROM employees WHERE id = ?`, [result.insertId]);
    res.status(201).json({ success: true, data: newEmp[0], message: 'Employee added successfully' });
  } catch (err) {
    if (err.code === 'ER_DUP_ENTRY')
      return res.status(409).json({ success: false, message: 'Employee ID already exists' });
    res.status(500).json({ success: false, message: err.message });
  }
};

const update = async (req, res) => {
  try {
    const { name, contact_number, email, team, role } = req.body;
    await pool.query(
      `UPDATE employees SET name=?, contact_number=?, email=?, team=?, role=?, updated_at=NOW() WHERE id=?`,
      [name, contact_number || null, email || null, team || null, role || null, req.params.id]
    );
    const [updated] = await pool.query(`SELECT * FROM employees WHERE id = ?`, [req.params.id]);
    res.json({ success: true, data: updated[0], message: 'Employee updated successfully' });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
};

const remove = async (req, res) => {
  try {
    await pool.query(`UPDATE employees SET is_active = 0 WHERE id = ?`, [req.params.id]);
    res.json({ success: true, message: 'Employee deleted successfully' });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
};

const getTeams = async (req, res) => {
  try {
    const [rows] = await pool.query(
      `SELECT DISTINCT team FROM employees WHERE is_active = 1 AND team IS NOT NULL ORDER BY team`
    );
    res.json({ success: true, data: rows.map(r => r.team) });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
};

module.exports = { getAll, getById, create, update, remove, getTeams };
