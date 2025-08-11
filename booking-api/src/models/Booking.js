Sure, here's the contents for the file `/booking-api/booking-api/src/models/Booking.js`:

const mongoose = require('mongoose');

const bookingSchema = new mongoose.Schema({
    id: {
        type: Number,
        required: true,
        unique: true
    },
    name: {
        type: String,
        required: true
    },
    phone: {
        type: String,
        required: true
    },
    email: {
        type: String,
        required: false
    },
    event_type: {
        type: String,
        required: true
    },
    date: {
        type: Date,
        required: true
    },
    details: {
        type: String,
        required: false
    },
    confirmed: {
        type: Boolean,
        default: false
    }
});

module.exports = mongoose.model('Booking', bookingSchema);