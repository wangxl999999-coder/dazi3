const express = require('express');
const router = express.Router();
const authController = require('../controllers/authController');
const auth = require('../middleware/auth');

router.post('/login', authController.login);
router.put('/user', auth, authController.updateUserInfo);
router.get('/user', auth, authController.getUserInfo);

module.exports = router;
