# Project Quiz System

## How the Project Works
Students can register and log in to the system, view available exams, take quizzes, and see their results.
Teachers can log in using predefined accounts, create exams, and manage questions for each exam.

---

## JavaScript Files 

### storage.js
This file is responsible for initializing the main data used in the project.
It automatically creates predefined teacher accounts and stores them in LocalStorage if they do not already exist.
This allows teachers to log in without a registration process.

---

### utils.js
This file contains shared utility functions used across the project.
The main function retrieves the currently logged-in user from SessionStorage and is used to protect pages based on user roles.

---

### auth.js
This file handles user registration and login.

During registration, student data such as username, password, grade, mobile number, and profile picture is saved in LocalStorage.
During login, the authenticated user is stored in SessionStorage to track the active session.

---

### teacher-dashboard.js
This file controls the teacher dashboard.
It verifies that the logged-in user is a teacher and allows them to create exams, view existing exams, delete exams, and navigate to question management.

---

### question-management.js
This file manages exam questions.
Teachers can add, edit, and delete questions, define answer choices, select the correct answer, assign difficulty levels, and set scores.
Questions can also include optional images.

A validation rule ensures that the total exam score does not exceed 100.

---

### student-profile.js
This file handles the student profile page.
It displays the student’s information, available exams, and completed exams with scores and dates.
Students can start a quiz directly from this page.

---

### quiz.js
This file controls the quiz execution.
It handles question and answer shuffling, timers, score calculation, sound effects, and final result display.
Quiz results are saved to the student’s profile in LocalStorage.

---

## Image Storage
Profile pictures and question images are converted to Base64 strings using the FileReader API.
These images are stored as strings inside LocalStorage rather than as physical image files.

---

## LocalStorage and SessionStorage Usage
LocalStorage is used to store persistent data such as users, exams, questions, and quiz results.
SessionStorage is used to store the currently logged-in user and is cleared on logout or when the session ends.


---

## Team Communication
email:  mmohamedabdelm@gmail.com
