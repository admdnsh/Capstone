// scripts/setupDatabase.js
const { Pool } = require('pg');
require('dotenv').config();

const pool = new Pool({
  connectionString: process.env.DATABASE_URL,
});

const setupDatabase = async () => {
  console.log('🚀 Starting database setup...\n');
  
  try {
    // Test connection first
    console.log('1. Testing database connection...');
    await pool.query('SELECT 1');
    console.log('   ✅ Database connection successful\n');

    // Create tables
    console.log('2. Creating tables...');
    await pool.query(`
      CREATE TABLE IF NOT EXISTS users (
        id SERIAL PRIMARY KEY,
        student_id VARCHAR(50) UNIQUE NOT NULL,
        name VARCHAR(100) NOT NULL,
        email VARCHAR(100) UNIQUE NOT NULL,
        faculty VARCHAR(100),
        year VARCHAR(50),
        created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
        updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
      );

      CREATE TABLE IF NOT EXISTS user_settings (
        id SERIAL PRIMARY KEY,
        user_id INTEGER REFERENCES users(id) ON DELETE CASCADE,
        notifications BOOLEAN DEFAULT true,
        dark_mode BOOLEAN DEFAULT false,
        auto_ride_suggestions BOOLEAN DEFAULT true,
        low_balance_alerts BOOLEAN DEFAULT true,
        study_reminders BOOLEAN DEFAULT true,
        created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
        updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
        UNIQUE(user_id)
      );

      CREATE TABLE IF NOT EXISTS classes (
        id SERIAL PRIMARY KEY,
        user_id INTEGER REFERENCES users(id) ON DELETE CASCADE,
        course_name VARCHAR(100) NOT NULL,
        course_code VARCHAR(50) NOT NULL,
        schedule_time TIME NOT NULL,
        schedule_days VARCHAR[] NOT NULL,
        location VARCHAR(100),
        lecturer VARCHAR(100),
        type VARCHAR(50) DEFAULT 'Lecture',
        created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
        updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
      );

      CREATE TABLE IF NOT EXISTS rides (
        id SERIAL PRIMARY KEY,
        driver_name VARCHAR(100) NOT NULL,
        driver_rating DECIMAL(2,1) DEFAULT 4.5,
        vehicle_type VARCHAR(50) NOT NULL,
        available_seats INTEGER NOT NULL,
        departure_time TIME NOT NULL,
        price DECIMAL(5,2) NOT NULL,
        pickup_location VARCHAR(100) NOT NULL,
        destination VARCHAR(100) NOT NULL,
        is_active BOOLEAN DEFAULT true,
        created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
      );

      CREATE TABLE IF NOT EXISTS bookings (
        id SERIAL PRIMARY KEY,
        user_id INTEGER REFERENCES users(id) ON DELETE CASCADE,
        ride_id INTEGER REFERENCES rides(id) ON DELETE CASCADE,
        booking_time TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
        status VARCHAR(50) DEFAULT 'confirmed',
        created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
      );

      CREATE TABLE IF NOT EXISTS wallet_transactions (
        id SERIAL PRIMARY KEY,
        user_id INTEGER REFERENCES users(id) ON DELETE CASCADE,
        amount DECIMAL(10,2) NOT NULL,
        type VARCHAR(50) NOT NULL,
        description TEXT,
        balance_after DECIMAL(10,2) NOT NULL,
        created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
      );
    `);
    console.log('   ✅ Tables created successfully\n');

    // Insert sample data
    console.log('3. Inserting sample data...');
    
    const usersResult = await pool.query(`
      INSERT INTO users (student_id, name, email, faculty, year) VALUES
      ('UBD123456', 'Ahmad Student', 'ahmad.student@ubd.edu.bn', 'Faculty of Science', 'Year 2')
      ON CONFLICT (student_id) DO NOTHING RETURNING *;
    `);
    console.log(`   ✅ Sample user added: ${usersResult.rows[0]?.name || 'Already exists'}`);

    const ridesResult = await pool.query(`
      INSERT INTO rides (driver_name, driver_rating, vehicle_type, available_seats, departure_time, price, pickup_location, destination) VALUES
      ('Ahmad', 4.8, 'Toyota Vios', 3, '09:30', 2.00, 'University Main Gate', 'Gadong'),
      ('Sarah', 4.9, 'Honda City', 2, '09:45', 1.50, 'Hostel A', 'City Center'),
      ('University Shuttle', 4.7, 'University Bus', 15, '09:15', 1.00, 'Main Campus', 'Tutong')
      ON CONFLICT DO NOTHING RETURNING *;
    `);
    console.log(`   ✅ ${ridesResult.rowCount} sample rides added`);

    const classesResult = await pool.query(`
      INSERT INTO classes (user_id, course_name, course_code, schedule_time, schedule_days, location, lecturer, type) VALUES
      (1, 'Computer Science 101', 'CS101', '10:00', '{"Mon", "Wed", "Fri"}', 'Room 301', 'Dr. Smith', 'Lecture'),
      (1, 'Mathematics 202', 'MATH202', '14:00', '{"Tue", "Thu"}', 'Room 205', 'Dr. Johnson', 'Tutorial'),
      (1, 'Physics 101', 'PHY101', '09:00', '{"Wed"}', 'Lab 102', 'Dr. Brown', 'Lab')
      ON CONFLICT DO NOTHING RETURNING *;
    `);
    console.log(`   ✅ ${classesResult.rowCount} sample classes added`);

    console.log('\n🎉 Database setup completed successfully!');
    console.log('\n📋 Summary:');
    console.log('   - 6 tables created');
    console.log('   - 1 sample user');
    console.log('   - 3 sample rides');
    console.log('   - 3 sample classes');
    
  } catch (error) {
    console.error('\n❌ Database setup failed:', error.message);
    console.log('\n🔧 Troubleshooting:');
    console.log('1. Check if PostgreSQL is running');
    console.log('2. Verify DATABASE_URL in .env file');
    console.log('3. Ensure database "unihub" exists');
  } finally {
    await pool.end();
  }
};

setupDatabase();