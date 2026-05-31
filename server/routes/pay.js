const express = require('express');
const router = express.Router();
const payController = require('../controllers/payController');
const auth = require('../middleware/auth');

router.post('/unified-order', auth, payController.createUnifiedOrder);
router.post('/notify', payController.payNotify);
router.post('/simulate-pay/:orderId', auth, payController.simulatePaySuccess);
router.get('/matches', auth, payController.getMyMatches);
router.get('/matches/:matchId', auth, payController.getMatchDetail);

module.exports = router;
