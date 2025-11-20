const express = require('express');
const mysql = require('mysql2/promise');
const cors = require('cors');

const app = express();
const PORT = 5000;

app.use(cors());
app.use(express.json());

// MySQL connection - ADD YOUR PASSWORD HERE
const pool = mysql.createPool({
  host: 'localhost',
  user: 'root',
  password: '123123', // ← ADD THE PASSWORD YOU USED EARLIER
  database: 'student_management',
  waitForConnections: true,
  connectionLimit: 10,
  queueLimit: 0
});

// Test database connection
async function testConnection() {
  try {
    const connection = await pool.getConnection();
    console.log('✅ Connected to MySQL database');
    connection.release();
  } catch (error) {
    console.log('❌ Database connection failed:', error.message);
    console.log('💡 Tip: Make sure MySQL is running and password is correct');
  }
}

testConnection();

// CREATE database and table if not exists
async function initializeDatabase() {
  try {
    // Create database
    const connection = await mysql.createConnection({
      host: 'localhost',
      user: 'root',
      password: '123123', // ← SAME PASSWORD AS ABOVE
    });
    
    await connection.execute('CREATE DATABASE IF NOT EXISTS student_management');
    await connection.execute('USE student_management');
    
    // Create table
    await connection.execute(`
      CREATE TABLE IF NOT EXISTS students (
        id INT AUTO_INCREMENT PRIMARY KEY,
        student_id VARCHAR(20) UNIQUE NOT NULL,
        name VARCHAR(100) NOT NULL,
        email VARCHAR(100) UNIQUE NOT NULL,
        course VARCHAR(50) NOT NULL,
        year_level INT NOT NULL,
        created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
      )
    `);
    
    console.log('✅ Database and table created successfully');
    await connection.end();
  } catch (error) {
    console.log('❌ Database initialization failed:', error.message);
  }
}

initializeDatabase();

// ROUTES

// GET all students
app.get('/api/students', async (req, res) => {
  try {
    const [rows] = await pool.execute('SELECT * FROM students ORDER BY created_at DESC');
    res.json(rows);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// GET student by ID
app.get('/api/students/:id', async (req, res) => {
  try {
    const [rows] = await pool.execute('SELECT * FROM students WHERE id = ?', [req.params.id]);
    if (rows.length === 0) {
      return res.status(404).json({ error: 'Student not found' });
    }
    res.json(rows[0]);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// CREATE new student
app.post('/api/students', async (req, res) => {
  try {
    const { student_id, name, email, course, year_level } = req.body;
    
    const [result] = await pool.execute(
      'INSERT INTO students (student_id, name, email, course, year_level) VALUES (?, ?, ?, ?, ?)',
      [student_id, name, email, course, year_level]
    );
    
    res.status(201).json({ 
      id: result.insertId, 
      message: 'Student created successfully' 
    });
  } catch (error) {
    if (error.code === 'ER_DUP_ENTRY') {
      res.status(400).json({ error: 'Student ID or Email already exists' });
    } else {
      res.status(500).json({ error: error.message });
    }
  }
});

// UPDATE student
app.put('/api/students/:id', async (req, res) => {
  try {
    const { student_id, name, email, course, year_level } = req.body;
    
    const [result] = await pool.execute(
      'UPDATE students SET student_id = ?, name = ?, email = ?, course = ?, year_level = ? WHERE id = ?',
      [student_id, name, email, course, year_level, req.params.id]
    );
    
    if (result.affectedRows === 0) {
      return res.status(404).json({ error: 'Student not found' });
    }
    
    res.json({ message: 'Student updated successfully' });
  } catch (error) {
    if (error.code === 'ER_DUP_ENTRY') {
      res.status(400).json({ error: 'Student ID or Email already exists' });
    } else {
      res.status(500).json({ error: error.message });
    }
  }
});

// DELETE student
app.delete('/api/students/:id', async (req, res) => {
  try {
    const [result] = await pool.execute('DELETE FROM students WHERE id = ?', [req.params.id]);
    
    if (result.affectedRows === 0) {
      return res.status(404).json({ error: 'Student not found' });
    }
    
    res.json({ message: 'Student deleted successfully' });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

app.listen(PORT, () => {
  console.log(`🚀 Server running on http://localhost:${PORT}`);
  console.log(`📊 API available at http://localhost:${PORT}/api/students`);
});