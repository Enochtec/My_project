const pool = require("../config/db");

async function verifyScanAndLog(req, res) {
  const { qrRawText, gateName } = req.body;

  if (!qrRawText) {
    return res.status(400).json({ message: "qrRawText is required." });
  }

  let parsed;
  try {
    parsed = JSON.parse(qrRawText);
  } catch (_error) {
    return res.status(400).json({ message: "Invalid QR payload format." });
  }

  const { qrToken } = parsed;
  if (!qrToken) {
    return res.status(400).json({ message: "QR token missing in payload." });
  }

  const client = await pool.connect();

  try {
    await client.query("BEGIN");

    const userResult = await client.query(
      `
        SELECT u.id, u.first_name, u.last_name, u.email, u.card_id
        FROM users u
        JOIN user_qr_codes q ON q.user_id = u.id
        WHERE q.qr_token = $1 AND q.is_active = true
      `,
      [qrToken],
    );

    if (userResult.rows.length === 0) {
      await client.query("ROLLBACK");
      return res.status(404).json({ message: "QR code not recognized or inactive." });
    }

    const user = userResult.rows[0];

    const lastLogResult = await client.query(
      `
        SELECT event_type
        FROM access_logs
        WHERE user_id = $1
        ORDER BY scanned_at DESC
        LIMIT 1
      `,
      [user.id],
    );

    const previousType = lastLogResult.rows[0]?.event_type;
    const eventType = previousType === "entry" ? "exit" : "entry";

    const logResult = await client.query(
      `
        INSERT INTO access_logs (user_id, event_type, gate_name)
        VALUES ($1, $2, COALESCE($3, 'Main Gate'))
        RETURNING id, event_type, gate_name, scanned_at
      `,
      [user.id, eventType, gateName || null],
    );

    await client.query("COMMIT");

    return res.json({
      message: `Scan verified. ${eventType.toUpperCase()} logged successfully.`,
      user,
      log: logResult.rows[0],
    });
  } catch (error) {
    await client.query("ROLLBACK");
    return res.status(500).json({ message: "Scan verification failed.", error: error.message });
  } finally {
    client.release();
  }
}

module.exports = {
  verifyScanAndLog,
};
