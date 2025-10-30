const express = require('express');
const router = express.Router();
const db = require('../../database');
const bcrypt = require('bcrypt');
require('dotenv').config();
const jwt = require('jsonwebtoken');

router.post('/login', async (req, res) => {

    const data = { ...req.body, ...req.query };
    const { email, password } = data;

    try {
        //query db result and put into existingUser array
        const [rows] = await db.query(
            'SELECT * from USERS WHERE email = ? and type = ?', [email, 'admin']
        );

        // condition check for existing email in db
        if (rows.length == 0) {
            return res.status(401).json({
                success: true,
                message: 'Invalid email or password.'
            });
        }

        // bcrypt hashing password function
        const admin = rows[0];
        const isMatch = await bcrypt.compare(password, admin.hash_password);
        

        if (!isMatch) {
            return res.status(401).json({
                success: true,
                message: 'Invalid email or password.'
            });
        }

        const token = jwt.sign(
            {id: admin.id, email: admin.email},
            process.env.JWT_SECRET,
            {expiresIn: '24h'}
        );

        res.status(200).json({
                success: true,
                message: 'Login Successful!',
                token
            });

    } catch (err) {

        res.status(500).json({
            success: false,
            message: 'User login failed',
            error: err.message
        });
    }



});

router.post('/register', async (req, res) => {
    const data = { ...req.body, ...req.query };
    const { name, email, password } = data;
    var errors = [];

    // input validation
    if (!name || name.trim() == '') errors.push('Name cannot be empty');

    if (!email || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
        errors.push('Please enter a valid email address and cannot be empty.');
    }

    if (!password || !/^.{8,}$/.test(password)) {
        errors.push('Password is required and must be at least 8 characters.');
    }

    // if got error above that is collected, prompt error message
    if (errors.length > 0) {
        return res.status(400).json({
            success: false,
            message: 'Validation failed',
            errors
        });
    }

    try {

        //query db result and put into existingUser array
        const [existingUser] = await db.query(
            'SELECT * from USERS WHERE email = ?', [email]
        );

        // condition check for existing email in db
        if (existingUser.length > 0) {
            return res.status(400).json({
                success: false,
                message: 'Email already registered. Please try another email.',
            });
        }

        // bcrypt hashing password function
        const hash = await bcrypt.hash(password, 10);
        const [result] = await db.query(
            'INSERT INTO users(name, email, hash_password, type) VALUES (?,?,?,?)',
            [name, email, hash, 'admin']
        );

        // success register status
        res.status(201).json({
            success: true,
            message: 'User registered successfully.',
            data: {id: result.insertId}
        });

    } catch (err) {

        res.status(500).json({
            success: false,
            message: 'Users registration failed',
            error: err.message
        });
    }

});

module.exports = router;