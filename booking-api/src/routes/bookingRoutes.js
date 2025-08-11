Sure, here's the contents for the file `/booking-api/booking-api/src/routes/bookingRoutes.js`:

const express = require('express');
const router = express.Router();
const bookingController = require('../controllers/bookingController');

// Route to get all bookings
router.get('/', bookingController.getAllBookings);

// Route to add a new booking
router.post('/', bookingController.addBooking);

// Route to confirm a booking
router.put('/:id/confirm', bookingController.confirmBooking);

// Route to update a booking date
router.put('/:id/date', bookingController.updateBookingDate);

module.exports = router;