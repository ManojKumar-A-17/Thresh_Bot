import express from 'express';
import { signup, login, getBalance, updateBalance } from '../controllers/authController.js';

const router = express.Router();


// Auth
router.post('/signup', signup);
router.post('/login', login);

// User balance
router.get('/balance/:id', getBalance);
router.post('/balance/:id', updateBalance);

export default router;
