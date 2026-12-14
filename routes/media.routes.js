const express = require("express");
const router = express.Router();
const mediaController = require("../controllers/media.controller");

router.post("/toggle", mediaController.togglePlayPause);
router.post("/play-or-start", mediaController.playOrStart);
router.post("/disney", mediaController.openDisneyPlus);
router.post("/volume-up", mediaController.volumeUp);
router.post("/volume-down", mediaController.volumeDown);
router.post("/pause", mediaController.pause);
router.post("/play", mediaController.play);
router.post("/netflix", mediaController.openNetflix);
router.post("/prime", mediaController.openPrime);


module.exports = router;
