const express = require('express');
const router = express.Router();
const messageController = require('../controllers/messageController');
const auth = require('../middleware/auth');

router.get('/', auth, messageController.getMessageList);
router.get('/unread-count', auth, messageController.getUnreadCount);
router.post('/:messageId/read', auth, messageController.markAsRead);
router.post('/read-all', auth, messageController.markAllAsRead);
router.post('/subscribe-template', auth, messageController.saveSubscribeTemplate);

module.exports = router;
