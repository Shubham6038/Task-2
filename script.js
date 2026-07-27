
let students = JSON.parse(localStorage.getItem('students')) || [];
let isEditing = false;
let editId = null;

//For DOM Selector Helper
const $ = id => document.getElementById(id);

document.addEventListener('DOMContentLoaded', () => renderStudents(students));


$('studentForm').addEventListener('submit', handleFormSubmit);
$('cancelBtn').addEventListener('click', resetForm);
$('searchBar').addEventListener('input', handleSearch);

// 1. Live Search Function
function handleSearch() {
    const query = $('searchBar').value.toLowerCase();
    const filtered = students.filter(s => 
        s.name.toLowerCase().includes(query) || 
        s.course.toLowerCase().includes(query)
    );
    renderStudents(filtered);
}

// 2. Add OR Update Handler
function handleFormSubmit(e) {
    e.preventDefault();
    if (!validateForm()) return; // Validation fail toh aage mat badho

    const data = {
        id: isEditing ? editId : Date.now().toString(),
        name: $('fullName').value.trim(),
        email: $('email').value.trim(),
        age: parseInt($('age').value),
        course: $('course').value.trim()
    };

   
    students = isEditing ? students.map(s => s.id === editId ? data : s) : [...students, data];
    
    saveAndRefresh();
    resetForm();
}

// 3. Form Validation
function validateForm() {
    let valid = true;
    
    // Sub-helper function error messages toggling ke liye
    const check = (input, condition, msg) => {
        input.nextElementSibling.innerText = condition ? '' : msg;
        if (!condition) valid = false;
    };
    
    check($('fullName'), $('fullName').value.trim() !== '', 'Name is required.');
    check($('email'), /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test($('email').value.trim()), 'Invalid email address.');
    check($('age'), parseInt($('age').value) > 0, 'Age must be a positive number.');
    check($('course'), $('course').value.trim() !== '', 'Course is required.');
    
    return valid;
}

// 4. Render Table (UI update code)
function renderStudents(list) {
    const tbody = $('studentTableBody');
    $('studentCount').innerText = list.length; // Live Counter update

    if (list.length === 0) {
        tbody.innerHTML = `<tr><td colspan="5" style="text-align:center;">No students found.</td></tr>`;
        return;
    }

    tbody.innerHTML = list.map(s => `
        <tr>
            <td>${s.name}</td>
            <td>${s.email}</td>
            <td>${s.age}</td>
            <td>${s.course}</td>
            <td>
                <button onclick="editStudent('${s.id}')">Edit</button>
                <button onclick="deleteStudent('${s.id}')">Delete</button>
            </td>
        </tr>`).join('');
}

// 5. Edit Student (Form fields me data push karna)
window.editStudent = id => {
    const student = students.find(s => s.id === id);
    if (!student) return;

    isEditing = true;
    editId = id;

    $('fullName').value = student.name;
    $('email').value = student.email;
    $('age').value = student.age;
    $('course').value = student.course;

    $('formTitle').innerText = "Edit Student";
    $('submitBtn').innerText = "Update";
    $('cancelBtn').classList.remove('hidden');
};

// 6. Delete Student
window.deleteStudent = id => {
    if (confirm("Are you sure you want to delete this student record?")) {
        students = students.filter(s => s.id !== id);
        saveAndRefresh();
        if (isEditing && editId === id) resetForm(); // Agar active edit wala hi delete kar diya toh form reset karo
    }
};

// 7. Core Helpers (LocalStorage updates & Form Cleaners)
function saveAndRefresh() {
    localStorage.setItem('students', JSON.stringify(students));
    renderStudents(students);
}

function resetForm() {
    $('studentForm').reset();
    isEditing = false;
    editId = null;
    $('formTitle').innerText = "Add New Student";
    $('submitBtn').innerText = "Add Student";
    $('cancelBtn').classList.add('hidden');
    document.querySelectorAll('.error-msg').forEach(e => e.innerText = '');
}