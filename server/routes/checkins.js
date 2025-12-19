const express = require('express');
const router = express.Router();
const checkinsController = require('@controllers/checkinsController');

router.post('/', checkinsController.createCheckin);

module.exports = router;