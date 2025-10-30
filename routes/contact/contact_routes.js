// For managing contact routes
const express = require( 'express' );
const router = express.Router();

// In-memory contact list
const contacts = [
    {id: 1, name: "Alice", phone: "123-456-7890"},
    {id: 2, name: "Bob", phone: "987-654-3210"},
    {id: 3, name: "Charlie", phone: "555-555-5555"}
]

// List all contacts
router.get( '/', (req, res) => {
    res.render('contact/contacts', {
        title: 'My Contact List',
        content: 'Manage & View Details of Contacts',
        contacts
    })
});

// Render form page
function renderFormPage(res, error = null){
    res.render('contact/contact_form',{
        title: 'Add New Contact',
        content: 'Fill the Details',
        error,
        formAction:'/contacts/add'
    });

}

// Add new contact
router.get('/add', (req, res) => renderFormPage(res));
router.post('/add', (req, res) => {
    const {name, phone} = req.body;

    const newContact = {
        id: contacts.length + 1,
        name: name,
        phone: phone
    };
    contacts.push(newContact);
    res.redirect('/contacts');
});

// View contact details
router.get('/:id', (req, res) => {
    const contact = contacts.find(c => c.id == Number(req.params.id));
    if(!contact) return res.status(404).send('Contact not found');
    res.render('contact/contact_details', {
        title: 'Contact Details',
        content: 'View your contact information',
        contact
    });

});

// Delete contact
router.post('/delete/:id', (req, res) => {
    const id = parseInt(req.params.id);
    const index = contacts.findIndex(c => c.id === id);

    // If contact not found
    if(index < 0) return res.status(404).send('Contact not found'); // 404 Not Found
    // Remove contact from array
    contacts.splice(index, 1);
    // Redirect to contact list
    res.redirect('/contacts');
});

module.exports = router;

