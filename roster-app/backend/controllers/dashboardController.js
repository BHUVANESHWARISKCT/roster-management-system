const { pool } = require('../config/db');

const getDashboard = async (req, res) => {
  try {
    const now = new Date();
    const year = now.getFullYear();
    const month = now.getMonth() + 1;

    const [[{ totalEmployees }]] = await pool.query(
      `SELECT COUNT(*) as totalEmployees FROM employees WHERE is_active = 1`
    );
    const [[{ totalContacts }]] = await pool.query(
      `SELECT COUNT(*) as totalContacts FROM contacts WHERE is_active = 1`
    );

    const [shiftCounts] = await pool.query(
      `SELECT shift, COUNT(*) as count FROM rosters
       WHERE year = ? AND month = ? AND shift IN ('1','2','3','G')
       GROUP BY shift`,
      [year, month]
    );

    const [teamStats] = await pool.query(
      `SELECT team, COUNT(*) as count FROM employees WHERE is_active = 1 GROUP BY team ORDER BY team`
    );

    const [todayShifts] = await pool.query(
      `SELECT r.shift, COUNT(*) as count FROM rosters r
       WHERE r.year = ? AND r.month = ? AND r.day = ? AND r.shift IN ('1','2','3','G')
       GROUP BY r.shift`,
      [year, month, now.getDate()]
    );

    res.json({
      success: true,
      data: {
        totalEmployees,
        totalContacts,
        currentMonth: { year, month },
        shiftCounts,
        teamStats,
        todayShifts,
      },
    });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
};

module.exports = { getDashboard };
