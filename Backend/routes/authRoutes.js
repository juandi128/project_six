const express = require('express');
const router = express.Router();
const { register, login, getLoggedInUser } = require('../controllers/authController');
const auth = require('../middleware/auth');

router.get('/', auth, getLoggedInUser);
router.post('/register', register);
router.post('/login', login);

module.exports = router;