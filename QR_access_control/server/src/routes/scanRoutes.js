const express = require("express");
const { verifyScanAndLog } = require("../controllers/scanController");

const router = express.Router();

router.post("/verify", verifyScanAndLog);

module.exports = router;
