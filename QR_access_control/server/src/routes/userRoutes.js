const express = require("express");
const {
  registerUser,
  listUsers,
  getUserCard,
  getUserQrCode,
  regenerateQr,
  updateNotificationPreference,
  getUserDashboard,
} = require("../controllers/userController");

const router = express.Router();

router.get("/", listUsers);
router.post("/register", registerUser);
router.get("/:id/card", getUserCard);
router.get("/:id/qr", getUserQrCode);
router.post("/:id/qr/regenerate", regenerateQr);
router.patch("/:id/preferences", updateNotificationPreference);
router.get("/:id/dashboard", getUserDashboard);

module.exports = router;
