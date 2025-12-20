const express = require('express');
const router = express.Router();
const { body } = require('express-validator');
const {
  getVehicles,
  getVehicle,
  getAvailableVehicles,
  createVehicle,
  updateVehicle,
  deleteVehicle,
  syncVehicleStatuses
} = require('../controllers/vehicleController');
const { protect, authorize } = require('../middleware/auth');

// Validation rules for vehicle
const vehicleValidation = [
  body('vehicleNumber').trim().notEmpty().withMessage('Vehicle number is required'),
  body('brand').trim().notEmpty().withMessage('Brand is required'),
  body('model').trim().notEmpty().withMessage('Model is required'),
  body('pricePerHour')
    .isNumeric()
    .withMessage('Price per hour must be a number')
    .custom(value => value >= 0)
    .withMessage('Price cannot be negative')
];

// Public routes
router.get('/', getVehicles);
router.get('/available', getAvailableVehicles);
router.get('/:id', getVehicle);

// Admin only routes
router.post('/sync-status', protect, authorize('admin'), syncVehicleStatuses);
router.post('/', protect, authorize('admin'), vehicleValidation, createVehicle);
router.put('/:id', protect, authorize('admin'), updateVehicle);
router.delete('/:id', protect, authorize('admin'), deleteVehicle);

module.exports = router;
