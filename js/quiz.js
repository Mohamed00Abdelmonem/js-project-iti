// This file contains all the logic for running the quiz.

document.addEventListener('DOMContentLoaded', () => {
    // --- Authentication and Setup ---
    const loggedInUser = getLoggedInUser();
    if (!loggedInUser || loggedInUser.role !== 'student') {
        alert('Access Denied. Please log in to take a quiz.');
        window.location.href = 'login.html';
        return;
    }

    const urlParams = new URLSearchParams(window.location.search);
    const examId = parseInt(urlParams.get('examId'));

    if (!examId) {
        alert('No exam specified.');
        window.location.href = 'student-profile.html';
        return;
    }

    const exams = JSON.parse(localStorage.getItem('exams')) || [];
    const currentExam = exams.find(exam => exam.id === examId);

    if (!currentExam) {
        alert('Exam not found.');
        window.location.href = 'student-profile.html';
        return;
    }

    // --- State Variables ---
    let currentQuestionIndex = 0;
    let score = 0;
    let timer;
    let timeLeft;
    // Shuffle questions for randomness
    const shuffledQuestions = currentExam.questions.sort(() => Math.random() - 0.5);

    // --- DOM Elements ---
    const quizTitle = document.getElementById('quiz-title');
    const timerBar = document.getElementById('timer-bar');
    const questionNumber = document.getElementById('question-number');
    const questionText = document.getElementById('question-text');
    const questionImage = document.getElementById('question-image');
    const answersContainer = document.getElementById('answers-container');
    const nextBtn = document.getElementById('next-btn');
    const resultScreen = document.getElementById('result-screen');
    const finalScoreP = document.getElementById('final-score');
    const quizContent = document.getElementById('quiz-content');
    const correctSound = document.getElementById('correct-sound');
    const wrongSound = document.getElementById('wrong-sound');

    // --- Main Quiz Logic ---
    function startQuiz() {
        quizTitle.textContent = currentExam.name;
        loadQuestion();
    }

    function loadQuestion() {
        // Reset from previous question
        answersContainer.innerHTML = '';
        nextBtn.disabled = true;
        clearInterval(timer);

        if (currentQuestionIndex >= shuffledQuestions.length) {
            endQuiz();
            return;
        }

        const question = shuffledQuestions[currentQuestionIndex];
        questionNumber.textContent = `Question ${currentQuestionIndex + 1} of ${shuffledQuestions.length}`;
        questionText.textContent = question.text;

        if (question.image) {
            questionImage.src = question.image;
            questionImage.style.display = 'block';
        } else {
            questionImage.style.display = 'none';
        }

        // Shuffle choices for this question
        const shuffledChoices = question.choices.sort(() => Math.random() - 0.5);
        shuffledChoices.forEach(choice => {
            const buttonContainer = document.createElement('div');
            buttonContainer.className = 'col-md-6 d-grid';
            const button = document.createElement('button');
            button.className = 'btn btn-outline-secondary btn-lg p-3 answer-btn mx-auto';
            button.textContent = choice;
            button.addEventListener('click', () => selectAnswer(button, choice, question.correctAnswer, question.score));
            buttonContainer.appendChild(button);
            answersContainer.appendChild(buttonContainer);
        });

        startTimer();
    }

    function startTimer() {
        timeLeft = 20; // Fixed 20 seconds per question for simplicity
        timerBar.style.width = '100%';
        timerBar.style.backgroundColor = '#28a745';

        timer = setInterval(() => {
            timeLeft--;
            const timePercentage = (timeLeft / 20) * 100;
            timerBar.style.width = `${timePercentage}%`;

            if (timePercentage < 50) timerBar.style.backgroundColor = '#ffc107';
            if (timePercentage < 25) timerBar.style.backgroundColor = '#dc3545';

            if (timeLeft <= 0) {
                clearInterval(timer);
                handleTimeOut();
            }
        }, 1000);
    }

    function handleTimeOut() {
        // Mark all answers as wrong
        Array.from(answersContainer.children).forEach(btn => {
            btn.disabled = true;
            btn.classList.add('wrong');
        });
        wrongSound.play();
        nextBtn.disabled = false;
    }

    function selectAnswer(selectedButton, selectedChoice, correctAnswer, questionScore) {
        clearInterval(timer);
        // Disable all buttons to prevent multiple clicks
        Array.from(answersContainer.children).forEach(btn => {
            btn.disabled = true;
        });

        // Find the button elements inside their containers
        const answerButtons = Array.from(answersContainer.querySelectorAll('.answer-btn'));

        if (selectedChoice === correctAnswer) {
            selectedButton.classList.remove('btn-outline-secondary');
            selectedButton.classList.add('btn-success');
            score += questionScore;
            correctSound.play();
        } else {
            selectedButton.classList.remove('btn-outline-secondary');
            selectedButton.classList.add('btn-danger');
            wrongSound.play();
            // Also show the correct answer
            answerButtons.forEach(btn => {
                if (btn.textContent === correctAnswer) {
                    btn.classList.remove('btn-outline-secondary');
                    btn.classList.add('btn-success');
                }
            });
        }

        nextBtn.disabled = false;
    }

    function endQuiz() {
        quizContent.style.display = 'none';
        resultScreen.style.display = 'block';
        
        const totalPossibleScore = currentExam.totalScore;
        const finalPercentage = totalPossibleScore > 0 ? Math.round((score / totalPossibleScore) * 100) : 0;

        finalScoreP.textContent = `${finalPercentage}% (${score} / ${totalPossibleScore})`;

        saveResult(finalPercentage);
    }

    function saveResult(finalScore) {
        // Get the full user object from LocalStorage to update it
        let users = JSON.parse(localStorage.getItem('users')) || [];
        const userIndex = users.findIndex(user => user.id === loggedInUser.id);

        if (userIndex !== -1) {
            const completedExam = {
                examId: currentExam.id,
                examName: currentExam.name,
                score: finalScore,
                date: new Date().toISOString()
            };

            // Ensure completedExams array exists
            if (!users[userIndex].completedExams) {
                users[userIndex].completedExams = [];
            }

            users[userIndex].completedExams.push(completedExam);
            localStorage.setItem('users', JSON.stringify(users));

            // Also update the session storage so the profile page is up-to-date if we go back
            sessionStorage.setItem('loggedInUser', JSON.stringify(users[userIndex]));
        }
    }

    nextBtn.addEventListener('click', () => {
        currentQuestionIndex++;
        loadQuestion();
    });

    // --- Start the Quiz ---
    startQuiz();
});
