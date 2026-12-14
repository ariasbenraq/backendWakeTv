const express = require("express");
const router = express.Router();
const powerController = require("../controllers/power.controller");

router.post("/on", powerController.powerOn);
router.post("/off", powerController.powerOff);
router.post("/on-disney", powerController.powerOnAndOpenDisney);
router.post("/disney-smart", powerController.smartOpenDisney);
router.post("/on-netflix", powerController.powerOnAndOpenNetflix);
router.post("/netflix-smart", powerController.smartOpenNetflix);
router.post("/on-prime", powerController.powerOnAndOpenPrime);
router.post("/prime-smart", powerController.smartOpenPrime);



module.exports = router;


