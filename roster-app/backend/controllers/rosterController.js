const { pool } = require('../config/db');

// GET /api/roster?year=2026&month=5
const getRoster = async (req, res) => {
  try {
    const { year, month } = req.query;
    if (!year || !month) return res.status(400).json({ success: false, message: 'year and month required' });

    const [employees] = await pool.query(
      `SELECT id, employee_id, name, team, role FROM employees WHERE is_active = 1 ORDER BY team, name`
    );

    const [shifts] = await pool.query(
      `SELECT r.employee_id as emp_db_id, r.day, r.shift
       FROM rosters r
       WHERE r.year = ? AND r.month = ?`,
      [year, month]
    );

    // Build map: empId -> { day -> shift }
    const shiftMap = {};
    shifts.forEach(s => {
      if (!shiftMap[s.emp_db_id]) shiftMap[s.emp_db_id] = {};
      shiftMap[s.emp_db_id][s.day] = s.shift;
    });

    const data = employees.map(emp => ({
      ...emp,
      shifts: shiftMap[emp.id] || {},
    }));

    res.json({ success: true, data, year: parseInt(year), month: parseInt(month) });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
};

// POST /api/roster/shift  { employee_id, year, month, day, shift }
const updateShift = async (req, res) => {
  try {
    const { employee_id, year, month, day, shift } = req.body;
    const validShifts = ['1', '2', '3', 'G', 'W', 'C', 'L', 'H', ''];
    if (!validShifts.includes(shift)) {
      return res.status(400).json({ success: false, message: 'Invalid shift value' });
    }

    await pool.query(
      `INSERT INTO rosters (employee_id, year, month, day, shift, created_by)
       VALUES (?,?,?,?,?,?)
       ON DUPLICATE KEY UPDATE shift=VALUES(shift), created_by=VALUES(created_by), updated_at=NOW()`,
      [employee_id, year, month, day, shift, req.user.id]
    );

    res.json({ success: true, message: 'Shift saved' });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
};

// POST /api/roster/bulk  { year, month, shifts: [{employee_id, day, shift}] }
const bulkUpdateShifts = async (req, res) => {
  try {
    const { year, month, shifts } = req.body;
    if (!shifts || !Array.isArray(shifts) || shifts.length === 0) {
      return res.status(400).json({ success: false, message: 'shifts array required' });
    }

    const conn = await pool.getConnection();
    await conn.beginTransaction();
    try {
      for (const s of shifts) {
        await conn.query(
          `INSERT INTO rosters (employee_id, year, month, day, shift, created_by)
           VALUES (?,?,?,?,?,?)
           ON DUPLICATE KEY UPDATE shift=VALUES(shift), created_by=VALUES(created_by), updated_at=NOW()`,
          [s.employee_id, year, month, s.day, s.shift, req.user.id]
        );
      }
      await conn.commit();
      conn.release();
      res.json({ success: true, message: `${shifts.length} shifts saved` });
    } catch (err) {
      await conn.rollback();
      conn.release();
      throw err;
    }
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
};

// GET /api/roster/summary?year=2026&month=5
const getSummary = async (req, res) => {
  try {
    const { year, month } = req.query;
    const [rows] = await pool.query(
      `SELECT shift, COUNT(*) as count
       FROM rosters
       WHERE year = ? AND month = ? AND shift IN ('1','2','3','G')
       GROUP BY shift ORDER BY shift`,
      [year, month]
    );

    const [teamRows] = await pool.query(
      `SELECT e.team,
        SUM(CASE WHEN r.shift='1' THEN 1 ELSE 0 END) as shift1,
        SUM(CASE WHEN r.shift='2' THEN 1 ELSE 0 END) as shift2,
        SUM(CASE WHEN r.shift='3' THEN 1 ELSE 0 END) as shift3,
        SUM(CASE WHEN r.shift='G' THEN 1 ELSE 0 END) as shiftG
       FROM rosters r
       JOIN employees e ON e.id = r.employee_id
       WHERE r.year = ? AND r.month = ? AND r.shift IN ('1','2','3','G')
       GROUP BY e.team ORDER BY e.team`,
      [year, month]
    );

    res.json({ success: true, shiftCounts: rows, teamBreakdown: teamRows });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
};

module.exports = { getRoster, updateShift, bulkUpdateShifts, getSummary };
