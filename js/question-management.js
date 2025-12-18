// This file handles all logic for the question-management.html page.

document.addEventListener('DOMContentLoaded', () => {
    // --- Page Setup and Authentication ---
    const loggedInUser = getLoggedInUser();
    if (!loggedInUser || loggedInUser.role !== 'teacher') {
        alert('Access Denied.');
        window.location.href = 'login.html';
        return;
    }

    // Get the exam ID from the URL query parameters
    const urlParams = new URLSearchParams(window.location.search);
    const examId = parseInt(urlParams.get('examId'));

    if (!examId) {
        alert('No exam selected.');
        window.location.href = 'teacher-dashboard.html';
        return;
    }

    let exams = JSON.parse(localStorage.getItem('exams')) || [];
    let currentExam = exams.find(exam => exam.id === examId);

    if (!currentExam) {
        alert('Exam not found.');
        window.location.href = 'teacher-dashboard.html';
        return;
    }

    // --- DOM Element References ---
    const examNameHeader = document.getElementById('exam-name-header');
    const questionForm = document.getElementById('question-form');
    const formTitle = document.getElementById('form-title');
    const questionIdInput = document.getElementById('question-id');
    const questionText = document.getElementById('question-text');
    const questionImageInput = document.getElementById('question-image');
    const imagePreview = document.getElementById('question-image-preview');
    const choiceInputs = document.querySelectorAll('.choice-input');
    const correctChoiceRadios = document.querySelectorAll('input[name="correct-answer"]');
    const difficulty = document.getElementById('difficulty');
    const score = document.getElementById('score');
    const totalScoreDisplay = document.getElementById('total-score');
    const questionsListDiv = document.getElementById('questions-list');
    const cancelEditBtn = document.getElementById('cancel-edit-btn');

    // --- Initial Page Load ---
    examNameHeader.textContent = currentExam.name;
    displayQuestions();
    updateTotalScore();

    // --- Image Preview Logic ---
    questionImageInput.addEventListener('change', () => {
        const file = questionImageInput.files[0];
        if (file) {
            const reader = new FileReader();
            reader.onload = (e) => {
                imagePreview.src = e.target.result;
                imagePreview.style.display = 'block';
            };
            reader.readAsDataURL(file);
        }
    });

    // --- Form Submission (Add/Edit Question) ---
    questionForm.addEventListener('submit', (event) => {
        event.preventDefault();

        // Collect form data
        const questionData = {
            id: questionIdInput.value ? parseInt(questionIdInput.value) : Date.now(), // Use timestamp for new ID
            text: questionText.value,
            image: imagePreview.src.startsWith('data:image') ? imagePreview.src : '',
            choices: Array.from(choiceInputs).map(input => input.value),
            correctAnswer: Array.from(choiceInputs)[document.querySelector('input[name="correct-answer"]:checked').value].value,
            difficulty: difficulty.value,
            score: parseInt(score.value)
        };

        // --- Validation ---
        if (questionData.choices.some(c => !c)) {
            alert('Please fill in all four answer choices.');
            return;
        }
        if (!questionData.correctAnswer) {
            alert('Please select the correct answer.');
            return;
        }

        const isEditing = !!questionIdInput.value;
        let newTotalScore = currentExam.totalScore;

        if (isEditing) {
            // Find the old question to adjust the score
            const oldQuestion = currentExam.questions.find(q => q.id === questionData.id);
            newTotalScore = newTotalScore - oldQuestion.score + questionData.score;
        } else {
            newTotalScore += questionData.score;
        }

        if (newTotalScore > 100) {
            alert('Total score for the exam cannot exceed 100. Please adjust the score for this question.');
            return;
        }

        // --- Save Data ---
        if (isEditing) {
            // Find and update the existing question
            const questionIndex = currentExam.questions.findIndex(q => q.id === questionData.id);
            currentExam.questions[questionIndex] = questionData;
        } else {
            // Add the new question
            currentExam.questions.push(questionData);
        }

        currentExam.totalScore = newTotalScore;

        // Update the exams array in LocalStorage
        const examIndex = exams.findIndex(exam => exam.id === examId);
        exams[examIndex] = currentExam;
        localStorage.setItem('exams', JSON.stringify(exams));

        alert('Question saved successfully!');
        resetForm();
        displayQuestions();
        updateTotalScore();
    });

    // --- Display Questions Function ---
    function displayQuestions() {
        questionsListDiv.innerHTML = ''; // Clear existing list
        if (currentExam.questions.length === 0) {
            questionsListDiv.innerHTML = '<p>No questions added yet.</p>';
            return;
        }

        currentExam.questions.forEach(q => {
            const questionElement = document.createElement('div');
            questionElement.className = 'card mb-3';
            questionElement.innerHTML = `
                <div class="card-body">
                    <div class="d-flex justify-content-between align-items-center">
                        <h5 class="card-title mb-0">${q.text} <span class="badge bg-info">${q.difficulty}</span> <span class="badge bg-secondary">Score: ${q.score}</span></h5>
                        <div>
                            <button class="btn btn-warning btn-sm btn-edit" data-id="${q.id}">Edit</button>
                            <button class="btn btn-danger btn-sm btn-delete" data-id="${q.id}">Delete</button>
                        </div>
                    </div>
                    <hr>
                    <ul class="list-group list-group-flush">
                        ${q.choices.map(c => `<li class="list-group-item ${c === q.correctAnswer ? 'list-group-item-success fw-bold' : ''}">${c}</li>`).join('')}
                    </ul>
                </div>
            `;
            questionsListDiv.appendChild(questionElement);
        });
    }

    // --- Edit and Delete Logic (Event Delegation) ---
    questionsListDiv.addEventListener('click', (event) => {
        const target = event.target;
        const questionId = parseInt(target.getAttribute('data-id'));

        // Handle Delete
        if (target.classList.contains('btn-delete')) {
            if (confirm('Are you sure you want to delete this question?')) {
                const questionToDelete = currentExam.questions.find(q => q.id === questionId);
                currentExam.totalScore -= questionToDelete.score;
                currentExam.questions = currentExam.questions.filter(q => q.id !== questionId);

                // Save changes to LocalStorage
                const examIndex = exams.findIndex(exam => exam.id === examId);
                exams[examIndex] = currentExam;
                localStorage.setItem('exams', JSON.stringify(exams));

                alert('Question deleted.');
                displayQuestions();
                updateTotalScore();
            }
        }

        // Handle Edit
        if (target.classList.contains('btn-edit')) {
            const questionToEdit = currentExam.questions.find(q => q.id === questionId);
            populateFormForEdit(questionToEdit);
        }
    });

    // --- Helper Functions ---
    function populateFormForEdit(question) {
        formTitle.textContent = 'Edit Question';
        questionIdInput.value = question.id;
        questionText.value = question.text;
        
        if (question.image) {
            imagePreview.src = question.image;
            imagePreview.style.display = 'block';
        } else {
            imagePreview.src = '#';
            imagePreview.style.display = 'none';
        }

        choiceInputs.forEach((input, index) => {
            input.value = question.choices[index];
        });

        const correctIndex = question.choices.indexOf(question.correctAnswer);
        if (correctIndex !== -1) {
            correctChoiceRadios[correctIndex].checked = true;
        }

        difficulty.value = question.difficulty;
        score.value = question.score;

        cancelEditBtn.style.display = 'inline-block';
        window.scrollTo(0, 0); // Scroll to top to see the form
    }

    function resetForm() {
        formTitle.textContent = 'Add New Question';
        questionForm.reset();
        questionIdInput.value = '';
        imagePreview.style.display = 'none';
        imagePreview.src = '#';
        cancelEditBtn.style.display = 'none';
    }

    function updateTotalScore() {
        totalScoreDisplay.textContent = currentExam.totalScore;
    }

    cancelEditBtn.addEventListener('click', resetForm);
});
