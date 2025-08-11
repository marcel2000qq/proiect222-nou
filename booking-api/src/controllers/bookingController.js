const Booking = require('../models/Booking');

// Obține toate rezervările
exports.getAllBookings = async (req, res) => {
    try {
        const bookings = await Booking.find();
        res.status(200).json(bookings);
    } catch (error) {
        res.status(500).json({ error: 'Eroare la obținerea rezervărilor' });
    }
};

// Adaugă o rezervare nouă
exports.addBooking = async (req, res) => {
    const newBooking = new Booking(req.body);
    try {
        const savedBooking = await newBooking.save();
        res.status(201).json(savedBooking);
    } catch (error) {
        res.status(500).json({ error: 'Eroare la salvarea rezervării' });
    }
};

// Confirmă o rezervare
exports.confirmBooking = async (req, res) => {
    try {
        const booking = await Booking.findByIdAndUpdate(req.params.id, { confirmed: true }, { new: true });
        if (!booking) {
            return res.status(404).json({ error: 'Rezervare negăsită' });
        }
        res.status(200).json({ message: 'Rezervare confirmată', booking });
    } catch (error) {
        res.status(500).json({ error: 'Eroare la confirmarea rezervării' });
    }
};

// Schimbă data unei rezervări
exports.updateBookingDate = async (req, res) => {
    try {
        const booking = await Booking.findByIdAndUpdate(req.params.id, { date: req.body.date }, { new: true });
        if (!booking) {
            return res.status(404).json({ error: 'Rezervare negăsită' });
        }
        res.status(200).json({ message: 'Data rezervării actualizată', booking });
    } catch (error) {
        res.status(500).json({ error: 'Eroare la actualizarea datei rezervării' });
    }
};