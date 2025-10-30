// Create student routes to list and add students using Express and EJS
const express = require( 'express' );
const router = express.Router();
const db = require( '../../database' ); // Import the database connection

// Student List Page
router.get( '/', async (req, res) => { // async function to handle database query
  try {
    const [result] = await db.query('SELECT * FROM users'); // Query to get all students
    const students = result; // Store the result in students array

    // Render the students_view EJS template with the students data
    res.render( 'students/students_view', {
      title: 'Student Management System',
      content: 'Manage and view details of the students.',
      students
    });
  } catch ( err ) {
    console.error( err );
  }
});

// Function to render the student form page
function renderFormPage(res, error = null, student = null) {
  
  const isUpdate = !!student; // Determine if it's an update or add operation
  
  res.render('students/student_form',{
    title: 'Student Management',
    content: isUpdate ? 'Update Student' : 'Add a new student to the database.',
    student,
    error,
    formAction: isUpdate ? `/students/update/${student.id}?_method=PUT` : '/students/add'
  });
}

// Update Student Page
router.get('/update/:id', async(req,res,student) => {
  try{

    // Query to get student by ID
    const[rows] = await db.query('SELECT * FROM users WHERE id = ?', [req.params.id]);

    // Check if student exists
    if(rows.length === 0) return res.status(404).send('Student not found');
    
    const student = rows[0]; // Get the student data

    // Render the form page with existing student data
    renderFormPage(res, null, student);

  }catch(err){
    console.error(err);
    res.status(500).send('Server Error');
  }
});

function runValidation(res, name, student_no, email, phone){

  if(!name || name.trim() === '') return renderFormPage(res, 'Name cannot be empty.');
  if ( !student_no || !/^\d+$/.test( student_no )) {
    return renderFormPage( res, 'Student number must contain numbers only and cannot be empty.' );
  }

  if ( !email || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test( email )) {
    return renderFormPage(res, 'Please enter a valid email address and cannot be empty.');
  }

  if ( !phone || !/^\d+$/.test( phone )) {
    return renderFormPage( res, 'Phone number must contain numbers only and cannot be empty.' );
  }
  return true;
}

// Handle Update Student Form Submission
router.put('/update/:id', async(req, res) => {
  const { name, student_no, email, phone } = req.body;
  runValidation(res, name, student_no, email, phone);
  // Update student in the database
  try{
    const [result] = await db.query(
      'UPDATE users SET name = ?, student_no = ?, email = ?, phone = ? WHERE id = ?',
      [name, student_no, email, phone, req.params.id]
    );
    if(result.affectedRows === 0) return res.status(404).send('Student not found.');
    res.redirect('/students'); // Redirect to student list after successful update
  }catch(err){
    console.error(err);
    return renderFormPage(res, 'Database Error, fail to update student. Please try again.');
  }

});

// Add Student Page
router.get('/add', (req, res) => renderFormPage(res));

// Handle Add Student Form Submission
router.post('/add', async(req, res) => {
  const { name, student_no, email, phone } = req.body;
  runValidation(res, name, student_no, email, phone);

  try {
    await db.query('INSERT INTO users(name, student_no, email, phone, type) VALUES (?, ?, ?, ?, ?)', 
      [name, student_no, email, phone, 'student']);
    res.redirect('/students'); // Redirect to student list after successful addition
  }catch(err){
    console.error(err);
    renderFormPage(res, 'Error adding student. Please try again.'); // Render form with error message
  }

});

// Delete contact
router.post('/delete/:id', async(req, res) => {
    try {
    await db.query('DELETE FROM users WHERE id = ?', [req.params.id]);
    res.redirect('/students');
  } catch (err) {
    console.error(err);
    res.status(500).send('Error deleting student');
  }
});

module.exports = router;
