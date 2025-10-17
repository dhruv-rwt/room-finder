const jwt = require('jsonwebtoken');
const { validationResult } = require('express-validator');
const Student = require('../models/Student');
const PgOwner = require('../models/PgOwner');
const Admin = require('../models/Admin');

// Generate JWT token
const generateToken = (id, role) => {
  return jwt.sign(
    { id, role },
    process.env.JWT_SECRET,
    { expiresIn: process.env.JWT_EXPIRE || '7d' }
  );
};

// Student Registration
const registerStudent = async (req, res) => {
  try {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({ errors: errors.array() });
    }

    const { name, email, password, phone, university, course, year_of_study, budget_min, budget_max, preferred_location, food_preference, cleanliness_level, lifestyle, smoking_preference } = req.body;

    // Check if student already exists
    const existingStudent = await Student.findOne({ where: { email } });
    if (existingStudent) {
      return res.status(400).json({ message: 'Student already exists with this email' });
    }

    // Clean up empty strings and convert to appropriate types
    const cleanData = {
      name,
      email,
      password,
      phone: phone && phone.trim() !== '' ? phone : null,
      university: university && university.trim() !== '' ? university : null,
      course: course && course.trim() !== '' ? course : null,
      year_of_study: year_of_study && year_of_study !== '' ? parseInt(year_of_study) : null,
      budget_min: budget_min && budget_min !== '' ? parseInt(budget_min) : null,
      budget_max: budget_max && budget_max !== '' ? parseInt(budget_max) : null,
      preferred_location: preferred_location && preferred_location.trim() !== '' ? preferred_location : null,
      food_preference: food_preference || 'both',
      cleanliness_level: cleanliness_level || 'moderate',
      lifestyle: lifestyle || 'flexible',
      smoking_preference: smoking_preference || 'non_smoker'
    };

    // Create new student
    const student = await Student.create(cleanData);

    const token = generateToken(student.id, 'student');

    res.status(201).json({
      message: 'Student registered successfully',
      token,
      user: {
        id: student.id,
        name: student.name,
        email: student.email,
        role: 'student'
      }
    });
  } catch (error) {
    console.error('Student registration error:', error);
    res.status(500).json({ message: 'Server error during registration' });
  }
};

// Student Login
const loginStudent = async (req, res) => {
  try {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({ errors: errors.array() });
    }

    const { email, password } = req.body;

    // Find student
    const student = await Student.findOne({ where: { email } });
    if (!student) {
      return res.status(401).json({ message: 'Invalid credentials' });
    }

    // Check password
    const isMatch = await student.comparePassword(password);
    if (!isMatch) {
      return res.status(401).json({ message: 'Invalid credentials' });
    }

    const token = generateToken(student.id, 'student');

    res.json({
      message: 'Login successful',
      token,
      user: {
        id: student.id,
        name: student.name,
        email: student.email,
        role: 'student'
      }
    });
  } catch (error) {
    console.error('Student login error:', error);
    res.status(500).json({ message: 'Server error during login' });
  }
};

// PG Owner Registration
const registerOwner = async (req, res) => {
  try {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({ errors: errors.array() });
    }

    const { name, email, password, phone, address } = req.body;

    // Check if owner already exists
    const existingOwner = await PgOwner.findOne({ where: { email } });
    if (existingOwner) {
      return res.status(400).json({ message: 'Owner already exists with this email' });
    }

    // Create new owner
    const owner = await PgOwner.create({
      name,
      email,
      password,
      phone,
      address
    });

    const token = generateToken(owner.id, 'owner');

    res.status(201).json({
      message: 'Owner registered successfully',
      token,
      user: {
        id: owner.id,
        name: owner.name,
        email: owner.email,
        role: 'owner'
      }
    });
  } catch (error) {
    console.error('Owner registration error:', error);
    res.status(500).json({ message: 'Server error during registration' });
  }
};

// PG Owner Login
const loginOwner = async (req, res) => {
  try {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({ errors: errors.array() });
    }

    const { email, password } = req.body;

    // Find owner
    const owner = await PgOwner.findOne({ where: { email } });
    if (!owner) {
      return res.status(401).json({ message: 'Invalid credentials' });
    }

    // Check password
    const isMatch = await owner.comparePassword(password);
    if (!isMatch) {
      return res.status(401).json({ message: 'Invalid credentials' });
    }

    const token = generateToken(owner.id, 'owner');

    res.json({
      message: 'Login successful',
      token,
      user: {
        id: owner.id,
        name: owner.name,
        email: owner.email,
        role: 'owner'
      }
    });
  } catch (error) {
    console.error('Owner login error:', error);
    res.status(500).json({ message: 'Server error during login' });
  }
};

// Admin Login
const loginAdmin = async (req, res) => {
  try {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({ errors: errors.array() });
    }

    const { email, password } = req.body;

    // Find admin
    const admin = await Admin.findOne({ where: { email } });
    if (!admin) {
      return res.status(401).json({ message: 'Invalid credentials' });
    }

    // Check password
    const isMatch = await admin.comparePassword(password);
    if (!isMatch) {
      return res.status(401).json({ message: 'Invalid credentials' });
    }

    const token = generateToken(admin.id, 'admin');

    res.json({
      message: 'Admin login successful',
      token,
      user: {
        id: admin.id,
        name: admin.name,
        email: admin.email,
        role: 'admin'
      }
    });
  } catch (error) {
    console.error('Admin login error:', error);
    res.status(500).json({ message: 'Server error during login' });
  }
};

// Get current user profile
const getProfile = async (req, res) => {
  try {
    res.json({
      user: req.user,
      role: req.userRole
    });
  } catch (error) {
    console.error('Get profile error:', error);
    res.status(500).json({ message: 'Server error' });
  }
};

// Update user profile
const updateProfile = async (req, res) => {
  try {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({ errors: errors.array() });
    }

    const updateData = { ...req.body };
    
    // Remove sensitive fields
    delete updateData.password;
    delete updateData.id;
    delete updateData.created_at;
    delete updateData.updated_at;

    await req.user.update(updateData);

    res.json({
      message: 'Profile updated successfully',
      user: req.user
    });
  } catch (error) {
    console.error('Update profile error:', error);
    res.status(500).json({ message: 'Server error during profile update' });
  }
};

module.exports = {
  registerStudent,
  loginStudent,
  registerOwner,
  loginOwner,
  loginAdmin,
  getProfile,
  updateProfile
};
