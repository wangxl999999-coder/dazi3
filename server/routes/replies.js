const express = require('express');
const router = express.Router();
const replyController = require('../controllers/replyController');
const auth = require('../middleware/auth');

router.post('/', auth, replyController.createReply);
router.post('/:replyId/accept', auth, replyController.acceptReply);
router.post('/:replyId/delete', auth, replyController.deleteReply);
router.post('/match/:matchId/missed', auth, replyController.markMissed);

module.exports = router;
