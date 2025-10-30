const express = require('express');
const router = express.Router();
const db = require('../../database');
const jwt = require('jsonwebtoken');

// Function to verify token
function verifyToken(req, res, next) {

    const authHeader = req.headers['authorization'];
    const token = authHeader && authHeader.split(' ')[1];
    if (!token) {
        return res.status(401).json({
            success: false,
            message: 'Access denied. No token provided.'
        });
    }

    jwt.verify(token, process.env.JWT_SECRET, (err, user) => {
        if (err) return res.status(403).json({
            success: false,
            message: 'Invalid token'
        });

        req.user = user;
        next();
    });
}

router.get('/', verifyToken, async (req, res) => {
    try {
        const [rows] = await db.query('SELECT name, student_no, email, phone from users;');
        res.json({
            success: true,
            message: 'Users retrieve successfully',
            data: rows
        });

    } catch (err) {
        console.error(err);
        res.status(500).json({
            success: false,
            message: 'Users retrieval failed',
            error: err.message
        });
    }
});

router.get('/:id', verifyToken, async (req, res) => {
    try {
        const [rows] = await db.query(
            'SELECT id, name, student_no, email, phone from users WHERE id=?', [req.params.id]);

        if (rows.length == 0) {
            return res.status(404).json({
                success: false,
                message: 'Student not found'
            })
        }

        res.json({
            success: true,
            message: 'Users retrieve successfully',
            data: rows[0]
        });

    } catch (err) {

        console.error(err);
        res.status(500).json({
            success: false,
            message: 'Users retrieval failed',
            error: err.message
        });

    }
});

router.post('/add', verifyToken, async (req, res) => {
    const data = { ...req.body, ...req.query };
    const { name, student_no, email, phone } = data;
    var errors = [];

    if (!name || name.trim() == '') errors.push('Name cannot be empty');
    if (!name || name.trim() === '') {
        return res.status(400).json({
            success: false,
            message: 'Name cannot be empty.'
        });
    }
    if (!student_no || !/^\d+$/.test(student_no)) {
        errors.push('Student number must contain numbers only and cannot be empty.');
    }

    if (!email || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
        errors.push('Please enter a valid email address and cannot be empty.');
    }

    if (!phone || !/^\d+$/.test(phone)) {
        errors.push('Phone number must contain numbers only and cannot be empty.');
    }
    if (errors.length > 0) {
        return res.status(400).json({
            success: false,
            message: "Validation failed",
            error: err.message
        });
    }

    try {
        // use sql query to insert data into db
        const [result] = await db.query(
            'INSERT INTO users (name, student_no, email, phone, type) VALUES (?,?,?,?,?)',
            [name, student_no, email, phone, 'student']
        );
        res.status(201).json({
            success: true,
            message: "Successfully inserted student information",
            data: {
                id: result.insertId
            }
        });

    } catch (err) {

        //catch error
        console.error(err);
        res.status(500).json({
            success: false,
            message: 'Users retrieval failed',
            error: err.message
        });

    }

});

router.put('/update/:id', verifyToken, async (req, res) => {

    const data = { ...req.body, ...req.query };
    const { name, student_no, email, phone } = data;
    var errors = [];

    if (!name || name.trim() == '') errors.push('Name cannot be empty');
    // if (!name || name.trim() === '') {
    //     return res.status(400).json({
    //         success: false,
    //         message: 'Name cannot be empty.'
    //     });
    // }
    if (!student_no || !/^\d+$/.test(student_no)) {
        errors.push('Student number must contain numbers only and cannot be empty.');
    }

    if (!email || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
        errors.push('Please enter a valid email address and cannot be empty.');
    }

    if (!phone || !/^\d+$/.test(phone)) {
        errors.push('Phone number must contain numbers only and cannot be empty.');
    }
    if (errors.length > 0) {
        return res.status(400).json({
            success: false,
            message: "Validation failed",
            errors
        });
    }

    try {
        // use sql query to update data into db
        const [result] = await db.query(
            'UPDATE users SET name = ?, student_no = ?, email = ?, phone = ? WHERE id = ?',
            [name, student_no, email, phone, req.params.id]
        );

        // error message check if there are updated rows 
        if (result.affectedRows == 0) {
            return res.status(404).json({
                success: false,
                message: 'Users not found'
            });
        }

        res.status(200).json({
            success: true,
            message: "Successfully updated student information",
            data: data
        });

    } catch (err) {

        //catch error
        console.error(err);
        res.status(500).json({
            success: false,
            message: 'Users update failed',
            error: err.message
        });

    }

});

router.delete('/delete/:id', verifyToken, async (req, res) => {
    try {
        const [rows] = await db.query(
            'DELETE FROM users WHERE id=?', [req.params.id]);

        if (rows.affectedRows == 0) {
            return res.status(404).json({
                success: false,
                message: 'Users not found'
            });
        }

        res.status(200).json({
            success: true,
            message: 'Users deleted successfully',
            id_deleted: req.params.id
        });

    } catch (err) {

        console.error(err);
        res.status(500).json({
            success: false,
            message: 'Users delete failed',
            error: err.message
        });

    }
});

module.exports = router; 