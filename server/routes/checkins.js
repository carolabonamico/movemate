const express = require('express');
const router = express.Router();
const checkinsController = require('@controllers/checkinsController');

router.post('/', checkinsController.createCheckin);
router.get('/today/:userId', checkinsController.hasCheckedInToday);
router.get('/today/details/:userId', checkinsController.getTodaysCheckin);
router.get('/suggested/:userId/:mood', checkinsController.getSuggestedEvents);

module.exports = router;