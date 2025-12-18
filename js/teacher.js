// This file will handle the logic for the teacher dashboard.

document.addEventListener('DOMContentLoaded', () => {
    // First, check if a user is logged in and is a teacher.
    const loggedInUser = getLoggedInUser();

    // If no user is logged in or the user is not a teacher, redirect to login.
    if (!loggedInUser || loggedInUser.role !== 'teacher') {
        alert('Access Denied. Only teachers can view this page.');
        window.location.href = 'login.html';
        return; // Stop executing the rest of the script
    }

    // --- Page Setup ---
    const teacherNameSpan = document.getElementById('teacher-name');
    const logoutBtn = document.getElementById('logout-btn');

    // Display the teacher's name
    teacherNameSpan.textContent = loggedInUser.username;

    // Handle logout
    logoutBtn.addEventListener('click', () => {
        sessionStorage.removeItem('loggedInUser'); // Clear the session
        alert('You have been logged out.');
        window.location.href = 'login.html';
    });

    // --- Create Exam Logic ---
    const createExamForm = document.getElementById('create-exam-form');
    createExamForm.addEventListener('submit', (event) => {
        event.preventDefault();

        const examName = document.getElementById('exam-name').value;
        const examDuration = parseInt(document.getElementById('exam-duration').value);
        const numQuestions = parseInt(document.getElementById('num-questions').value);

        if (!examName || !examDuration || !numQuestions) {
            alert('Please fill all fields.');
            return;
        }

        if (numQuestions < 15) {
            alert('An exam must have at least 15 questions.');
            return;
        }

        const exams = JSON.parse(localStorage.getItem('exams')) || [];
        const newExam = {
            id: exams.length > 0 ? Math.max(...exams.map(e => e.id)) + 1 : 101,
            name: examName,
            duration: examDuration,
            totalScore: 0, // Will be calculated as questions are added
            assignedTo: [],
            questions: []
        };

        exams.push(newExam);
        localStorage.setItem('exams', JSON.stringify(exams));

        alert(`Exam "${examName}" created successfully! Now add questions.`);
        createExamForm.reset();
        displayExams(); // Refresh the list of exams
    });

    // --- Display Exams Logic ---
    function displayExams() {
        const exams = JSON.parse(localStorage.getItem('exams')) || [];
        const examsListDiv = document.getElementById('exams-list');
        examsListDiv.innerHTML = ''; // Clear the list first

        if (exams.length === 0) {
            examsListDiv.innerHTML = '<p>No exams created yet.</p>';
            return;
        }

        const table = document.createElement('table');
        table.className = 'table table-striped table-hover';
        table.innerHTML = `
            <thead class="table-dark">
                <tr>
                    <th>Exam Name</th>
                    <th>Duration</th>
                    <th>Questions</th>
                    <th>Actions</th>
                </tr>
            </thead>
            <tbody>
            </tbody>
        `;

        const tbody = table.querySelector('tbody');
        exams.forEach(exam => {
            const row = document.createElement('tr');
            row.innerHTML = `
                <td>${exam.name}</td>
                <td>${exam.duration} mins</td>
                <td>${exam.questions.length}</td>
                <td>
                    <button class="btn btn-warning btn-sm btn-edit" data-id="${exam.id}">Manage</button>
                    <button class="btn btn-danger btn-sm btn-delete" data-id="${exam.id}">Delete</button>
                </td>
            `;
            tbody.appendChild(row);
        });

        examsListDiv.appendChild(table);
    }

    // --- Event Delegation for Actions ---
    const examsListDiv = document.getElementById('exams-list');
    examsListDiv.addEventListener('click', (event) => {
        const target = event.target;

        // Handle Delete Exam
        if (target.classList.contains('btn-delete')) {
            const examId = parseInt(target.getAttribute('data-id'));
            // Confirm before deleting
            if (confirm('Are you sure you want to delete this exam? This action cannot be undone.')) {
                let exams = JSON.parse(localStorage.getItem('exams')) || [];
                exams = exams.filter(exam => exam.id !== examId);
                localStorage.setItem('exams', JSON.stringify(exams));
                alert('Exam deleted successfully.');
                displayExams(); // Refresh the list
            }
        }

        // Handle Manage Questions
        if (target.classList.contains('btn-edit')) {
            const examId = target.getAttribute('data-id');
            // Redirect to a new page to manage questions for this specific exam
            window.location.href = `question-management.html?examId=${examId}`;
        }
    });

    // Initial display of exams when the page loads
    displayExams();
});
