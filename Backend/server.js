

// // server.js
// const express = require('express');
// const cors = require('cors');
// const bcrypt = require('bcrypt');
// const jwt = require('jsonwebtoken');
// const db = require('./database');

// const app = express();
// const PORT = process.env.PORT || 5000;
// const JWT_SECRET = 'eventify_secret_key_change_in_production';

// app.use(cors());
// app.use(express.json());

// // 1. GET API: Fetch all events
// app.get('/api/events', (req, res) => {
//     const { category, search } = req.query;
//     let query = `SELECT * FROM events WHERE 1=1`;
//     let params = [];

//     if (category && category !== 'all') {
//         query += ` AND category = ?`;
//         params.push(category);
//     }

//     if (search) {
//         query += ` AND (title LIKE ? OR location LIKE ?)`;
//         params.push(`%${search}%`, `%${search}%`);
//     }

//     db.all(query, params, (err, rows) => {
//         if (err) return res.status(500).json({ error: err.message });
//         res.json({ events: rows });
//     });
// });

// // 2. POST API: User Registration (NEW)
// app.post('/api/register', async (req, res) => {
//     const { name, email, password } = req.body;

//     if (!name || !email || !password) {
//         return res.status(400).json({ error: 'Please provide name, email, and password.' });
//     }

//     try {
//         const hashedPassword = await bcrypt.hash(password, 10);
//         const query = `INSERT INTO users (name, email, password) VALUES (?, ?, ?)`;

//         db.run(query, [name, email, hashedPassword], function (err) {
//             if (err) {
//                 if (err.message.includes('UNIQUE constraint failed')) {
//                     return res.status(400).json({ error: 'Email already registered.' });
//                 }
//                 return res.status(500).json({ error: err.message });
//             }

//             const token = jwt.sign({ id: this.lastID, name, email }, JWT_SECRET, { expiresIn: '1d' });
//             res.status(201).json({
//                 message: 'Registration successful',
//                 token,
//                 user: { id: this.lastID, name, email }
//             });
//         });
//     } catch (error) {
//         res.status(500).json({ error: 'Server error during registration.' });
//     }
// });

// // 3. POST API: User Login (NEW)
// app.post('/api/login', (req, res) => {
//     const { email, password } = req.body;

//     if (!email || !password) {
//         return res.status(400).json({ error: 'Please provide email and password.' });
//     }

//     db.get(`SELECT * FROM users WHERE email = ?`, [email], async (err, user) => {
//         if (err) return res.status(500).json({ error: err.message });
//         if (!user) return res.status(400).json({ error: 'Invalid email or password.' });

//         const isMatch = await bcrypt.compare(password, user.password);
//         if (!isMatch) return res.status(400).json({ error: 'Invalid email or password.' });

//         const token = jwt.sign({ id: user.id, name: user.name, email: user.email }, JWT_SECRET, { expiresIn: '1d' });
//         res.json({
//             message: 'Login successful',
//             token,
//             user: { id: user.id, name: user.name, email: user.email }
//         });
//     });
// });

// // 4. POST API: Create booking ticket
// app.post('/api/bookings', (req, res) => {
//     const { eventId, attendeeName, attendeeEmail, quantity, paymentMethod } = req.body;

//     if (!eventId || !attendeeName || !attendeeEmail || !quantity) {
//         return res.status(400).json({ error: 'Missing required booking details.' });
//     }

//     db.get(`SELECT * FROM events WHERE id = ?`, [eventId], (err, event) => {
//         if (err || !event) return res.status(404).json({ error: 'Event not found.' });

//         const totalAmount = event.price * quantity;
//         const bookingRef = 'EVT-DEMO-' + Date.now().toString().slice(-8);

//         const query = `INSERT INTO bookings (booking_ref, event_id, attendee_name, attendee_email, quantity, total_amount, payment_method) VALUES (?, ?, ?, ?, ?, ?, ?)`;
//         const params = [bookingRef, eventId, attendeeName, attendeeEmail, quantity, totalAmount, paymentMethod || 'UPI (demo)'];

//         db.run(query, params, function (err) {
//             if (err) return res.status(500).json({ error: err.message });

//             res.status(201).json({
//                 message: 'Booking created successfully',
//                 ticket: {
//                     bookingId: bookingRef,
//                     eventName: event.title,
//                     date: event.date,
//                     time: event.time,
//                     location: event.location,
//                     attendee: attendeeName,
//                     quantity: quantity,
//                     total: totalAmount,
//                     paymentMethod: paymentMethod || 'UPI (demo)',
//                     status: 'DEMO BOOKING - NOT PAID'
//                 }
//             });
//         });
//     });
// });

// app.listen(PORT, () => {
//     console.log(`Server running on http://localhost:${PORT}`);
// });

// server.js
const express = require('express');
const cors = require('cors');
const bcrypt = require('bcrypt');
const jwt = require('jsonwebtoken');
const db = require('./database');

const app = express();
const PORT = process.env.PORT || 5502;
const JWT_SECRET = 'eventify_secret_key_change_in_production';

app.use(cors());
app.use(express.json());

// Auth Middleware for protected endpoints
function authenticateToken(req, res, next) {
    const authHeader = req.headers['authorization'];
    const token = authHeader && authHeader.split(' ')[1];
    if (!token) return res.status(401).json({ error: 'Access denied. Token missing.' });

    jwt.verify(token, JWT_SECRET, (err, user) => {
        if (err) return res.status(403).json({ error: 'Invalid or expired token.' });
        req.user = user;
        next();
    });
}

function requireAdmin(req, res, next) {
    if (req.user && req.user.role === 'admin') {
        next();
    } else {
        res.status(403).json({ error: 'Access denied. Admin privileges required.' });
    }
}

// 1. GET API: Fetch events
app.get('/api/events', (req, res) => {
    const { category, search } = req.query;
    let query = `SELECT * FROM events WHERE 1=1`;
    let params = [];

    if (category && category !== 'all') {
        query += ` AND category = ?`;
        params.push(category);
    }
    if (search) {
        query += ` AND (title LIKE ? OR location LIKE ?)`;
        params.push(`%${search}%`, `%${search}%`);
    }

    db.all(query, params, (err, rows) => {
        if (err) return res.status(500).json({ error: err.message });
        res.json({ events: rows });
    });
});

// 2. User Registration
app.post('/api/register', async (req, res) => {
    const { name, email, password } = req.body;
    if (!name || !email || !password) return res.status(400).json({ error: 'All fields required.' });

    try {
        const hashedPassword = await bcrypt.hash(password, 10);
        const query = `INSERT INTO users (name, email, password, role) VALUES (?, ?, ?, 'user')`;

        db.run(query, [name, email, hashedPassword], function (err) {
            if (err) {
                if (err.message.includes('UNIQUE constraint failed')) {
                    return res.status(400).json({ error: 'Email already registered.' });
                }
                return res.status(500).json({ error: err.message });
            }

            const token = jwt.sign({ id: this.lastID, name, email, role: 'user' }, JWT_SECRET, { expiresIn: '1d' });
            res.status(201).json({
                message: 'Registration successful',
                token,
                user: { id: this.lastID, name, email, role: 'user' }
            });
        });
    } catch (error) {
        res.status(500).json({ error: 'Server error during registration.' });
    }
});

// 3. User & Admin Login
app.post('/api/login', (req, res) => {
    const { email, password } = req.body;
    if (!email || !password) return res.status(400).json({ error: 'Provide email and password.' });

    db.get(`SELECT * FROM users WHERE email = ?`, [email], async (err, user) => {
        if (err) return res.status(500).json({ error: err.message });
        if (!user) return res.status(400).json({ error: 'Invalid email or password.' });

        const isMatch = await bcrypt.compare(password, user.password);
        if (!isMatch) return res.status(400).json({ error: 'Invalid email or password.' });

        const token = jwt.sign({ id: user.id, name: user.name, email: user.email, role: user.role }, JWT_SECRET, { expiresIn: '1d' });
        res.json({
            message: 'Login successful',
            token,
            user: { id: user.id, name: user.name, email: user.email, role: user.role }
        });
    });
});

// 4. ADMIN CRUD: Add Event
// 4. ADMIN CRUD: Add Event (Updated with Validation)
app.post('/api/events', authenticateToken, requireAdmin, (req, res) => {
    const { id, title, category, date, time, location, price, prize, image_url } = req.body;

    // Validate required fields
    if (!id || !title || !category || !date || !time || !location || price === undefined || !prize || !image_url) {
        return res.status(400).json({ error: 'All fields are required.' });
    }

    const query = `INSERT INTO events (id, title, category, date, time, location, price, prize, image_url) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)`;
    db.run(query, [id, title, category, date, time, location, Number(price), prize, image_url], function(err) {
        if (err) {
            if (err.message.includes('UNIQUE constraint failed')) {
                return res.status(400).json({ error: 'Event ID already exists. Please choose a unique ID.' });
            }
            return res.status(500).json({ error: err.message });
        }
        res.status(201).json({ message: 'Event created successfully.' });
    });
});


// 6. User Ticket Booking
app.post('/api/bookings', (req, res) => {
    const { eventId, attendeeName, attendeeEmail, quantity, paymentMethod } = req.body;

    db.get(`SELECT * FROM events WHERE id = ?`, [eventId], (err, event) => {
        if (err || !event) return res.status(404).json({ error: 'Event not found.' });

        const totalAmount = event.price * quantity;
        const bookingRef = 'EVT-' + Math.random().toString(36).substring(2, 9).toUpperCase();

        const query = `INSERT INTO bookings (booking_ref, event_id, attendee_name, attendee_email, quantity, total_amount, payment_method) VALUES (?, ?, ?, ?, ?, ?, ?)`;
        db.run(query, [bookingRef, eventId, attendeeName, attendeeEmail, quantity, totalAmount, paymentMethod || 'UPI'], function (err) {
            if (err) return res.status(500).json({ error: err.message });

            res.status(201).json({
                message: 'Booking successful',
                ticket: {
                    bookingId: bookingRef,
                    eventName: event.title,
                    date: event.date,
                    time: event.time,
                    location: event.location,
                    attendee: attendeeName,
                    quantity: quantity,
                    total: totalAmount,
                    paymentMethod: paymentMethod || 'UPI'
                }
            });
        });
    });
});
// Add this endpoint in server.js
app.get('/api/bookings/user', authenticateToken, (req, res) => {
    const userEmail = req.user.email;
    db.all(`SELECT b.*, e.title as event_title, e.date as event_date, e.time as event_time, e.location as event_location 
            FROM bookings b 
            JOIN events e ON b.event_id = e.id 
            WHERE b.attendee_email = ? 
            ORDER BY b.created_at DESC`, [userEmail], (err, rows) => {
        if (err) return res.status(500).json({ error: err.message });
        res.json({ bookings: rows });
    });
});

app.listen(PORT, () => console.log(`Server running on http://localhost:${PORT}`));