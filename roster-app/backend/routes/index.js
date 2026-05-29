const express = require('express');
const router = express.Router();
const { authenticate, requireEditAccess } = require('../middleware/auth');
const auth = require('../controllers/authController');
const emp = require('../controllers/employeeController');
const roster = require('../controllers/rosterController');
const contact = require('../controllers/contactController');
const dashboard = require('../controllers/dashboardController');

// Auth
router.post('/auth/login', auth.login);
router.get('/auth/me', authenticate, auth.getMe);

// Dashboard
router.get('/dashboard', authenticate, dashboard.getDashboard);

// Employees
router.get('/employees', authenticate, emp.getAll);
router.get('/employees/teams', authenticate, emp.getTeams);
router.get('/employees/:id', authenticate, emp.getById);
router.post('/employees', authenticate, requireEditAccess, emp.create);
router.put('/employees/:id', authenticate, requireEditAccess, emp.update);
router.delete('/employees/:id', authenticate, requireEditAccess, emp.remove);

// Roster
router.get('/roster', authenticate, roster.getRoster);
router.get('/roster/summary', authenticate, roster.getSummary);
router.post('/roster/shift', authenticate, requireEditAccess, roster.updateShift);
router.post('/roster/bulk', authenticate, requireEditAccess, roster.bulkUpdateShifts);

// Contacts
router.get('/contacts', authenticate, contact.getAll);
router.post('/contacts', authenticate, requireEditAccess, contact.create);
router.put('/contacts/:id', authenticate, requireEditAccess, contact.update);
router.delete('/contacts/:id', authenticate, requireEditAccess, contact.remove);

module.exports = router;
