import express from 'express';
import { auth } from '../middleware/auth.js';
import {
  getUserRules,
  createRule,
  updateRule,
  deleteRule,
  triggerProcessing,
} from '../controllers/automationController.js';

const router = express.Router();

// All routes require authentication
router.use(auth);

// Get all automation rules for the logged-in user
router.get('/', getUserRules);

// Create a new automation rule
router.post('/', createRule);

// Update an existing rule
router.put('/:id', updateRule);

// Delete a rule
router.delete('/:id', deleteRule);

// Manually trigger processing (for schedulers like n8n)
router.post('/process', triggerProcessing);

export default router;
