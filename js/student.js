// This file will handle the logic for the student profile page.

document.addEventListener('DOMContentLoaded', () => {
    // --- Authentication and Page Setup ---
    const loggedInUser = getLoggedInUser();

    if (!loggedInUser || loggedInUser.role !== 'student') {
        alert('Access Denied. Please log in as a student.');
        window.location.href = 'login.html';
        return;
    }

    // --- DOM Element References ---
    const profilePicImg = document.getElementById('profile-pic');
    const usernameSpan = document.getElementById('student-username');
    const logoutBtn = document.getElementById('logout-btn');
    const requiredExamsListDiv = document.getElementById('required-exams-list');
    const completedExamsListDiv = document.getElementById('completed-exams-list');

    // --- Display Profile Information ---
    usernameSpan.textContent = loggedInUser.username;
    if (loggedInUser.profilePicture) {
        profilePicImg.src = loggedInUser.profilePicture;
    } else {
        // A default placeholder image if none is provided
        profilePicImg.src = 'https://via.placeholder.com/100'; 
    }

    // --- Logout Logic ---
    logoutBtn.addEventListener('click', () => {
        sessionStorage.removeItem('loggedInUser');
        alert('You have been logged out.');
        window.location.href = 'login.html';
    });

    // --- Display Exam Lists ---
    function displayExams() {
        const allExams = JSON.parse(localStorage.getItem('exams')) || [];
        const studentCompletedExams = loggedInUser.completedExams || [];

        // Get IDs of exams the student has already taken
        const completedExamIds = studentCompletedExams.map(exam => exam.examId);

        // Filter exams into two lists: required and completed
        const requiredExams = allExams.filter(exam => !completedExamIds.includes(exam.id));
        
        // Clear previous lists
        requiredExamsListDiv.innerHTML = '';
        completedExamsListDiv.innerHTML = '';

        // --- Render Required Exams ---
        if (requiredExams.length > 0) {
            requiredExams.forEach(exam => {
                const examCard = document.createElement('div');
                examCard.className = 'col-md-4 mb-3';
                examCard.innerHTML = `
                    <div class="card h-100 text-center shadow-sm">
                        <div class="card-body">
                            <h5 class="card-title">${exam.name}</h5>
                            <p class="card-text">${exam.questions.length} Questions | ${exam.duration} Minutes</p>
                            <button class="btn btn-success btn-start-quiz" data-exam-id="${exam.id}">Start Quiz</button>
                        </div>
                    </div>
                `;
                requiredExamsListDiv.appendChild(examCard);
            });
        } else {
            requiredExamsListDiv.innerHTML = '<p>No new exams available. Great job!</p>';
        }

        // --- Render Completed Exams ---
        if (studentCompletedExams.length > 0) {
            const table = document.createElement('table');
            table.className = 'table table-striped table-hover';
            table.innerHTML = `
                <thead class="table-dark">
                    <tr>
                        <th>Exam Name</th>
                        <th>Score</th>
                        <th>Date</th>
                    </tr>
                </thead>
                <tbody>
                </tbody>
            `;
            const tbody = table.querySelector('tbody');
            studentCompletedExams.forEach(exam => {
                const row = document.createElement('tr');
                row.innerHTML = `
                    <td>${exam.examName}</td>
                    <td>${exam.score} / 100</td>
                    <td>${new Date(exam.date).toLocaleDateString()}</td>
                `;
                tbody.appendChild(row);
            });
            completedExamsListDiv.appendChild(table);
        } else {
            completedExamsListDiv.innerHTML = '<p>You have not completed any exams yet.</p>';
        }
    }

    // --- Event Listener for Starting a Quiz ---
    requiredExamsListDiv.addEventListener('click', (event) => {
        if (event.target.classList.contains('btn-start-quiz')) {
            const examId = event.target.getAttribute('data-exam-id');
            // Redirect to the quiz page, passing the exam ID
            window.location.href = `quiz.html?examId=${examId}`;
        }
    });

    // Initial call to display the exams
    displayExams();
});
