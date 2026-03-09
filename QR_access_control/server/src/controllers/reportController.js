const pool = require("../config/db");

async function getAttendanceReport(req, res) {
  const startDate = req.query.startDate || "1970-01-01";
  const endDate = req.query.endDate || new Date().toISOString().slice(0, 10);

  try {
    const reportResult = await pool.query(
      `
        SELECT
          u.id AS user_id,
          u.first_name,
          u.last_name,
          u.email,
          DATE(al.scanned_at) AS attendance_date,
          MIN(CASE WHEN al.event_type = 'entry' THEN al.scanned_at END) AS first_entry,
          MAX(CASE WHEN al.event_type = 'exit' THEN al.scanned_at END) AS last_exit,
          COUNT(*) AS total_scans
        FROM access_logs al
        JOIN users u ON u.id = al.user_id
        WHERE DATE(al.scanned_at) BETWEEN $1 AND $2
        GROUP BY u.id, u.first_name, u.last_name, u.email, DATE(al.scanned_at)
        ORDER BY attendance_date DESC, u.first_name ASC
      `,
      [startDate, endDate],
    );

    return res.json({
      filters: { startDate, endDate },
      totalRows: reportResult.rows.length,
      rows: reportResult.rows,
    });
  } catch (error) {
    return res.status(500).json({ message: "Unable to generate report.", error: error.message });
  }
}

module.exports = {
  getAttendanceReport,
};
