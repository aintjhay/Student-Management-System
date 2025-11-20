import React, { useState, useEffect } from 'react';
import axios from 'axios';
import './App.css';

const API_URL = 'http://localhost:5000/api';

function App() {
  const [students, setStudents] = useState([]);
  const [loading, setLoading] = useState(true);
  const [message, setMessage] = useState({ type: '', text: '' });
  const [editingStudent, setEditingStudent] = useState(null);
  const [searchTerm, setSearchTerm] = useState('');

  const [formData, setFormData] = useState({
    student_id: '',
    name: '',
    email: '',
    course: 'BSIT',
    year_level: 1
  });

  const fetchStudents = async () => {
    try {
      const response = await axios.get(`${API_URL}/students`);
      setStudents(response.data);
    } catch (error) {
      showMessage('error', 'Error fetching students. Make sure backend is running.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchStudents();
  }, []);

  const showMessage = (type, text) => {
    setMessage({ type, text });
    setTimeout(() => setMessage({ type: '', text: '' }), 5000);
  };

  const handleInputChange = (e) => {
    const { name, value } = e.target;
    setFormData(prev => ({
      ...prev,
      [name]: value
    }));
  };

  const resetForm = () => {
    setFormData({
      student_id: '',
      name: '',
      email: '',
      course: 'BSIT',
      year_level: 1
    });
    setEditingStudent(null);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    
    try {
      if (editingStudent) {
        await axios.put(`${API_URL}/students/${editingStudent.id}`, formData);
        showMessage('success', 'Student updated successfully!');
      } else {
        await axios.post(`${API_URL}/students`, formData);
        showMessage('success', 'Student created successfully!');
      }
      
      resetForm();
      fetchStudents();
    } catch (error) {
      showMessage('error', error.response?.data?.error || 'Error saving student');
    }
  };

  const handleEdit = (student) => {
    setFormData({
      student_id: student.student_id,
      name: student.name,
      email: student.email,
      course: student.course,
      year_level: student.year_level
    });
    setEditingStudent(student);
    // Scroll to form
    document.getElementById('student-form').scrollIntoView({ behavior: 'smooth' });
  };

  const handleDelete = async (id) => {
    if (!window.confirm('Are you sure you want to delete this student?')) {
      return;
    }

    try {
      await axios.delete(`${API_URL}/students/${id}`);
      showMessage('success', 'Student deleted successfully!');
      fetchStudents();
    } catch (error) {
      showMessage('error', 'Error deleting student');
    }
  };

  // Filter students based on search term
  const filteredStudents = students.filter(student =>
    student.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
    student.student_id.toLowerCase().includes(searchTerm.toLowerCase()) ||
    student.email.toLowerCase().includes(searchTerm.toLowerCase()) ||
    student.course.toLowerCase().includes(searchTerm.toLowerCase())
  );

  // Calculate statistics
  const totalStudents = students.length;
  const bsitCount = students.filter(s => s.course === 'BSIT').length;
  const bscsCount = students.filter(s => s.course === 'BSCS').length;

  if (loading) {
    return (
      <div className="container">
        <div className="loading">Loading students...</div>
      </div>
    );
  }

  return (
    <div className="container">
      {/* Header */}
      <div className="header">
        <h1>Student Management System</h1>
        <p>Faculty Project - Advanced CRUD Operations with MySQL & React</p>
      </div>

      {/* Statistics */}
      <div className="stats-container">
        <div className="stat-card">
          <span className="stat-number">{totalStudents}</span>
          <span className="stat-label">Total Students</span>
        </div>
        <div className="stat-card">
          <span className="stat-number">{bsitCount}</span>
          <span className="stat-label">BSIT Students</span>
        </div>
        <div className="stat-card">
          <span className="stat-number">{bscsCount}</span>
          <span className="stat-label">BSCS Students</span>
        </div>
      </div>

      {/* Messages */}
      {message.text && (
        <div className={`alert alert-${message.type}`}>
          {message.text}
        </div>
      )}

      {/* Student Form */}
      <div className="card form-container" id="student-form">
        <div className="card-header">
          <h2>{editingStudent ? 'Edit Student' : 'Add New Student'}</h2>
        </div>
        <div className="card-body">
          <form onSubmit={handleSubmit}>
            <div className="form-row">
              <div className="form-group">
                <label>Student ID</label>
                <input
                  type="text"
                  name="student_id"
                  value={formData.student_id}
                  onChange={handleInputChange}
                  required
                  placeholder="e.g., 2023-001"
                />
              </div>

              <div className="form-group">
                <label>Full Name</label>
                <input
                  type="text"
                  name="name"
                  value={formData.name}
                  onChange={handleInputChange}
                  required
                  placeholder="e.g., Juan Dela Cruz"
                />
              </div>
            </div>

            <div className="form-row">
              <div className="form-group">
                <label>Email Address</label>
                <input
                  type="email"
                  name="email"
                  value={formData.email}
                  onChange={handleInputChange}
                  required
                  placeholder="e.g., juan.delacruz@example.com"
                />
              </div>

              <div className="form-group">
                <label>Course Program</label>
                <select
                  name="course"
                  value={formData.course}
                  onChange={handleInputChange}
                  required
                >
                  <option value="BSIT">BS in Information Technology</option>
                  <option value="BSCS">BS in Computer Science</option>
                  <option value="BSIS">BS in Information Systems</option>
                  <option value="BSCpE">BS in Computer Engineering</option>
                </select>
              </div>
            </div>

            <div className="form-row">
              <div className="form-group">
                <label>Year Level</label>
                <select
                  name="year_level"
                  value={formData.year_level}
                  onChange={handleInputChange}
                  required
                >
                  <option value={1}>1st Year</option>
                  <option value={2}>2nd Year</option>
                  <option value={3}>3rd Year</option>
                  <option value={4}>4th Year</option>
                </select>
              </div>
            </div>

            <div className="form-group">
              <button type="submit" className="btn btn-primary">
                {editingStudent ? 'Update Student' : 'Add Student'}
              </button>
              {editingStudent && (
                <button type="button" className="btn btn-cancel" onClick={resetForm}>
                  Cancel Edit
                </button>
              )}
            </div>
          </form>
        </div>
      </div>

      {/* Students Table */}
      <div className="card students-table">
        <div className="card-header">
          <h2>Student Records ({filteredStudents.length})</h2>
        </div>
        <div className="card-body">
          {/* Search Bar */}
          <div className="form-group">
            <label>Search Students</label>
            <input
              type="text"
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              placeholder="Search by name, ID, email, or course..."
            />
          </div>

          {filteredStudents.length === 0 ? (
            <div className="empty-state">
              No students found. {searchTerm && 'Try adjusting your search terms.'}
            </div>
          ) : (
            <div className="table-container">
              <table>
                <thead>
                  <tr>
                    <th>Student ID</th>
                    <th>Full Name</th>
                    <th>Email Address</th>
                    <th>Course Program</th>
                    <th>Year Level</th>
                    <th>Actions</th>
                  </tr>
                </thead>
                <tbody>
                  {filteredStudents.map((student) => (
                    <tr key={student.id}>
                      <td>
                        <strong>{student.student_id}</strong>
                      </td>
                      <td>{student.name}</td>
                      <td>{student.email}</td>
                      <td>
                        <span style={{
                          padding: '4px 8px',
                          borderRadius: '12px',
                          fontSize: '0.75rem',
                          fontWeight: '500',
                          background: student.course === 'BSIT' ? '#dbeafe' : 
                                    student.course === 'BSCS' ? '#f0f9ff' : 
                                    student.course === 'BSIS' ? '#fef3c7' : '#f3e8ff',
                          color: student.course === 'BSIT' ? '#1e40af' : 
                                student.course === 'BSCS' ? '#0c4a6e' : 
                                student.course === 'BSIS' ? '#92400e' : '#7e22ce'
                        }}>
                          {student.course}
                        </span>
                      </td>
                      <td>
                        <span style={{
                          padding: '4px 8px',
                          borderRadius: '50%',
                          background: '#6366f1',
                          color: 'white',
                          fontSize: '0.75rem',
                          fontWeight: '600',
                          minWidth: '24px',
                          display: 'inline-block',
                          textAlign: 'center'
                        }}>
                          {student.year_level}
                        </span>
                      </td>
                      <td className="actions">
                        <button
                          className="btn btn-edit"
                          onClick={() => handleEdit(student)}
                        >
                          Edit
                        </button>
                        <button
                          className="btn btn-delete"
                          onClick={() => handleDelete(student.id)}
                        >
                          Delete
                        </button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

export default App;