
// const sqlite3 = require('sqlite3').verbose();
// const path = require('path');

// const dbPath = path.resolve(__dirname, '../events.db');
// const db = new sqlite3.Database(dbPath, (err) => {
//     if (err) {
//         console.error('Error opening database', err.message);
//     } else {
//         console.log('Connected to the SQLite database.');
//     }
// });

// db.serialize(() => {
//     // 1. Events Table
//     db.run(`CREATE TABLE IF NOT EXISTS events (
//         id TEXT PRIMARY KEY,
//         title TEXT NOT NULL,
//         category TEXT NOT NULL,
//         date TEXT NOT NULL,
//         time TEXT NOT NULL,
//         location TEXT NOT NULL,
//         price INTEGER NOT NULL,
//         prize TEXT NOT NULL,
//         image_url TEXT NOT NULL
//     )`);

//     // 2. Bookings Table
//     db.run(`CREATE TABLE IF NOT EXISTS bookings (
//         id INTEGER PRIMARY KEY AUTOINCREMENT,
//         booking_ref TEXT UNIQUE NOT NULL,
//         event_id TEXT NOT NULL,
//         attendee_name TEXT NOT NULL,
//         attendee_email TEXT NOT NULL,
//         quantity INTEGER NOT NULL,
//         total_amount INTEGER NOT NULL,
//         payment_method TEXT NOT NULL,
//         created_at DATETIME DEFAULT CURRENT_TIMESTAMP
//     )`);

//     // 3. Users Table (NEW)
//     db.run(`CREATE TABLE IF NOT EXISTS users (
//         id INTEGER PRIMARY KEY AUTOINCREMENT,
//         name TEXT NOT NULL,
//         email TEXT UNIQUE NOT NULL,
//         password TEXT NOT NULL,
//         created_at DATETIME DEFAULT CURRENT_TIMESTAMP
//     )`);

//     // Seed initial events if empty
//     db.get("SELECT COUNT(*) as count FROM events", (err, row) => {
//         if (row && row.count === 0) {
//             const initialEvents = [
//                 { id: 'tech', title: 'Tech Innovation Summit', category: 'technology', date: '14 November 2026', time: '10 AM', location: 'HITEX Exhibition Center, Hyderabad', price: 499, prize: '₹50,000', image_url: 'https://images.unsplash.com/photo-1540575467063-178a50c2df87?auto=format&fit=crop&w=900&q=80' },
//                 { id: 'music', title: 'Live Music Night', category: 'music', date: '21 November 2026', time: '6 PM', location: 'Gachibowli Indoor Stadium, Hyderabad', price: 799, prize: '₹10,000', image_url: 'https://images.unsplash.com/photo-1506157786151-b8491531f063?auto=format&fit=crop&w=900&q=80' },
//                 { id: 'web', title: 'Build Your First Website', category: 'workshop', date: '28 November 2026', time: '11 AM', location: 'T-Hub, Hyderabad', price: 299, prize: '₹15,000', image_url: 'https://images.unsplash.com/photo-1516321318423-f06f85e504b3?auto=format&fit=crop&w=900&q=80' },
//                 { id: 'art', title: 'Creative Arts Festival', category: 'art', date: '5 December 2026', time: '12 PM', location: 'Shilparamam, Hyderabad', price: 199, prize: '₹20,000', image_url: 'https://images.unsplash.com/photo-1513364776144-60967b0f800f?auto=format&fit=crop&w=900&q=80' },
//                 { id: 'startup', title: 'Startup Connect Meetup', category: 'business', date: '12 December 2026', time: '10 AM', location: 'T-Hub, Hyderabad', price: 399, prize: '₹25,000', image_url: 'https://images.unsplash.com/photo-1517245386807-bb43f82c33c4?auto=format&fit=crop&w=900&q=80' },
//                 { id: 'gaming', title: 'Esports Challenge', category: 'gaming', date: '19 December 2026', time: '2 PM', location: 'Gaming Arena, Hyderabad', price: 599, prize: '₹75,000', image_url: 'https://images.unsplash.com/photo-1542751371-adc38448a05e?auto=format&fit=crop&w=900&q=80' }
//             ];

//             const stmt = db.prepare(`INSERT OR IGNORE INTO events (id, title, category, date, time, location, price, prize, image_url) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)`);
//             initialEvents.forEach(ev => {
//                 stmt.run(ev.id, ev.title, ev.category, ev.date, ev.time, ev.location, ev.price, ev.prize, ev.image_url);
//             });
//             stmt.finalize();
//             console.log('Database seeded with initial events.');
//         }
//     });
// });

// module.exports = db;

// database.js
const sqlite3 = require('sqlite3').verbose();
const path = require('path');
const bcrypt = require('bcrypt');

const dbPath = path.resolve(__dirname, '../events.db');
const db = new sqlite3.Database(dbPath, (err) => {
    if (err) console.error('Error opening database', err.message);
    else console.log('Connected to SQLite database.');
});

db.serialize(() => {
    // Events Table
    db.run(`CREATE TABLE IF NOT EXISTS events (
        id TEXT PRIMARY KEY,
        title TEXT NOT NULL,
        category TEXT NOT NULL,
        date TEXT NOT NULL,
        time TEXT NOT NULL,
        location TEXT NOT NULL,
        price INTEGER NOT NULL,
        prize TEXT NOT NULL,
        image_url TEXT NOT NULL
    )`);

    // Bookings Table
    db.run(`CREATE TABLE IF NOT EXISTS bookings (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        booking_ref TEXT UNIQUE NOT NULL,
        event_id TEXT NOT NULL,
        attendee_name TEXT NOT NULL,
        attendee_email TEXT NOT NULL,
        quantity INTEGER NOT NULL,
        total_amount INTEGER NOT NULL,
        payment_method TEXT NOT NULL,
        created_at DATETIME DEFAULT CURRENT_TIMESTAMP
    )`);

    // Users Table (With role field)
    db.run(`CREATE TABLE IF NOT EXISTS users (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        name TEXT NOT NULL,
        email TEXT UNIQUE NOT NULL,
        password TEXT NOT NULL,
        role TEXT NOT NULL DEFAULT 'user',
        created_at DATETIME DEFAULT CURRENT_TIMESTAMP
    )`, async () => {
        // Seed default Admin User if not existing
        const adminEmail = 'admin@eventify.com';
        db.get(`SELECT * FROM users WHERE email = ?`, [adminEmail], async (err, row) => {
            if (!row) {
                const hashedPassword = await bcrypt.hash('admin123', 10);
                db.run(`INSERT INTO users (name, email, password, role) VALUES (?, ?, ?, ?)`,
                    ['System Admin', adminEmail, hashedPassword, 'admin']);
                console.log('Default Admin seeded: admin@eventify.com / admin123');
            }
        });
    });

    // Seed initial events if empty
    db.get("SELECT COUNT(*) as count FROM events", (err, row) => {
        if (row && row.count === 0) {
            const initialEvents = [
                { id: 'tech', title: 'Tech Innovation Summit', category: 'technology', date: '14 November 2026', time: '10 AM', location: 'HITEX Exhibition Center, Hyderabad', price: 499, prize: '₹50,000', image_url: 'https://images.unsplash.com/photo-1540575467063-178a50c2df87?auto=format&fit=crop&w=900&q=80' },
                { id: 'music', title: 'Live Music Night', category: 'music', date: '21 November 2026', time: '6 PM', location: 'Gachibowli Indoor Stadium, Hyderabad', price: 799, prize: '₹10,000', image_url: 'https://images.unsplash.com/photo-1506157786151-b8491531f063?auto=format&fit=crop&w=900&q=80' }
            ];
            const stmt = db.prepare(`INSERT OR IGNORE INTO events (id, title, category, date, time, location, price, prize, image_url) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)`);
            initialEvents.forEach(ev => stmt.run(ev.id, ev.title, ev.category, ev.date, ev.time, ev.location, ev.price, ev.prize, ev.image_url));
            stmt.finalize();
        }
    });
});

module.exports = db;