const { randomUUID } = require("crypto");
const QRCode = require("qrcode");
const pool = require("../config/db");

function generateCardId() {
  return `CARD-${String(Math.floor(100000 + Math.random() * 900000))}`;
}

async function generateQrAssets(userId, cardId) {
  const qrToken = randomUUID();
  const qrPayload = JSON.stringify({ userId, cardId, qrToken });
  const qrImage = await QRCode.toDataURL(qrPayload);

  return { qrToken, qrPayload, qrImage };
}

async function registerUser(req, res) {
  const { firstName, lastName, email, role, photoUrl, notificationFrequency } = req.body;

  if (!firstName || !lastName || !email) {
    return res.status(400).json({ message: "firstName, lastName, and email are required." });
  }

  const cardId = generateCardId();
  const client = await pool.connect();

  try {
    await client.query("BEGIN");

    const userInsert = await client.query(
      `
        INSERT INTO users (first_name, last_name, email, role, photo_url, card_id, notification_frequency)
        VALUES ($1, $2, $3, $4, $5, $6, COALESCE($7, 'daily'))
        RETURNING id, first_name, last_name, email, role, photo_url, card_id, notification_frequency, created_at
      `,
      [firstName, lastName, email, role || null, photoUrl || null, cardId, notificationFrequency || null],
    );

    const user = userInsert.rows[0];
    const { qrToken, qrPayload, qrImage } = await generateQrAssets(user.id, user.card_id);

    await client.query(
      `
        INSERT INTO user_qr_codes (user_id, qr_token, qr_payload, qr_image)
        VALUES ($1, $2, $3, $4)
      `,
      [user.id, qrToken, qrPayload, qrImage],
    );

    await client.query("COMMIT");

    return res.status(201).json({
      message: "User registered successfully.",
      user,
      qrCode: {
        token: qrToken,
        payload: qrPayload,
        image: qrImage,
      },
    });
  } catch (error) {
    await client.query("ROLLBACK");
    return res.status(500).json({ message: "Registration failed.", error: error.message });
  } finally {
    client.release();
  }
}

async function listUsers(req, res) {
  try {
    const result = await pool.query(
      `
        SELECT id, first_name, last_name, email, role, photo_url, card_id, notification_frequency, created_at
        FROM users
        ORDER BY created_at DESC
      `,
    );

    return res.json(result.rows);
  } catch (error) {
    return res.status(500).json({ message: "Unable to fetch users.", error: error.message });
  }
}

async function getUserCard(req, res) {
  const userId = Number(req.params.id);

  if (!Number.isInteger(userId)) {
    return res.status(400).json({ message: "Invalid user id." });
  }

  try {
    const result = await pool.query(
      `
        SELECT
          u.id,
          u.first_name,
          u.last_name,
          u.email,
          u.role,
          u.photo_url,
          u.card_id,
          u.notification_frequency,
          q.qr_token,
          q.qr_payload,
          q.qr_image
        FROM users u
        JOIN user_qr_codes q ON q.user_id = u.id
        WHERE u.id = $1 AND q.is_active = true
      `,
      [userId],
    );

    if (result.rows.length === 0) {
      return res.status(404).json({ message: "User card not found." });
    }

    return res.json(result.rows[0]);
  } catch (error) {
    return res.status(500).json({ message: "Unable to fetch card.", error: error.message });
  }
}

async function getUserQrCode(req, res) {
  const userId = Number(req.params.id);

  if (!Number.isInteger(userId)) {
    return res.status(400).json({ message: "Invalid user id." });
  }

  try {
    const result = await pool.query(
      `
        SELECT user_id, qr_token, qr_payload, qr_image, created_at
        FROM user_qr_codes
        WHERE user_id = $1 AND is_active = true
      `,
      [userId],
    );

    if (result.rows.length === 0) {
      return res.status(404).json({ message: "Active QR code not found." });
    }

    return res.json(result.rows[0]);
  } catch (error) {
    return res.status(500).json({ message: "Unable to fetch QR code.", error: error.message });
  }
}

async function regenerateQr(req, res) {
  const userId = Number(req.params.id);

  if (!Number.isInteger(userId)) {
    return res.status(400).json({ message: "Invalid user id." });
  }

  const client = await pool.connect();

  try {
    await client.query("BEGIN");

    const userResult = await client.query("SELECT id, card_id FROM users WHERE id = $1", [userId]);
    if (userResult.rows.length === 0) {
      await client.query("ROLLBACK");
      return res.status(404).json({ message: "User not found." });
    }

    const { card_id: cardId } = userResult.rows[0];
    const { qrToken, qrPayload, qrImage } = await generateQrAssets(userId, cardId);

    await client.query("UPDATE user_qr_codes SET is_active = false WHERE user_id = $1", [userId]);
    await client.query(
      `
        INSERT INTO user_qr_codes (user_id, qr_token, qr_payload, qr_image, is_active)
        VALUES ($1, $2, $3, $4, true)
      `,
      [userId, qrToken, qrPayload, qrImage],
    );

    await client.query("COMMIT");

    return res.json({
      message: "QR code regenerated successfully.",
      qrCode: {
        token: qrToken,
        payload: qrPayload,
        image: qrImage,
      },
    });
  } catch (error) {
    await client.query("ROLLBACK");
    return res.status(500).json({ message: "Unable to regenerate QR.", error: error.message });
  } finally {
    client.release();
  }
}

async function updateNotificationPreference(req, res) {
  const userId = Number(req.params.id);
  const { notificationFrequency } = req.body;

  if (!Number.isInteger(userId)) {
    return res.status(400).json({ message: "Invalid user id." });
  }

  if (!["daily", "weekly", "monthly"].includes(notificationFrequency)) {
    return res.status(400).json({ message: "notificationFrequency must be daily, weekly, or monthly." });
  }

  try {
    const result = await pool.query(
      `
        UPDATE users
        SET notification_frequency = $1
        WHERE id = $2
        RETURNING id, first_name, last_name, email, role, photo_url, card_id, notification_frequency
      `,
      [notificationFrequency, userId],
    );

    if (result.rows.length === 0) {
      return res.status(404).json({ message: "User not found." });
    }

    return res.json({ message: "Notification preference updated.", user: result.rows[0] });
  } catch (error) {
    return res.status(500).json({ message: "Unable to update preference.", error: error.message });
  }
}

async function getUserDashboard(req, res) {
  const userId = Number(req.params.id);
  const limit = Math.min(Number(req.query.limit || 50), 200);

  if (!Number.isInteger(userId)) {
    return res.status(400).json({ message: "Invalid user id." });
  }

  try {
    const userResult = await pool.query(
      `
        SELECT id, first_name, last_name, email, role, photo_url, card_id, notification_frequency, created_at
        FROM users
        WHERE id = $1
      `,
      [userId],
    );

    if (userResult.rows.length === 0) {
      return res.status(404).json({ message: "User not found." });
    }

    const logsResult = await pool.query(
      `
        SELECT id, event_type, gate_name, scanned_at
        FROM access_logs
        WHERE user_id = $1
        ORDER BY scanned_at DESC
        LIMIT $2
      `,
      [userId, limit],
    );

    return res.json({
      user: userResult.rows[0],
      logs: logsResult.rows,
    });
  } catch (error) {
    return res.status(500).json({ message: "Unable to load dashboard.", error: error.message });
  }
}

module.exports = {
  registerUser,
  listUsers,
  getUserCard,
  getUserQrCode,
  regenerateQr,
  updateNotificationPreference,
  getUserDashboard,
};
