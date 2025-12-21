# Project Quiz System

## How the Project Works
Students can register and login to the system, see available exams, take quizzes, and check their results.
Teachers login using predefined accounts, create exams, and manage questions for each exam.

---

## JavaScript Files 

### storage.js
This file is responsible for initialize the main data used in the project.
It create predefined teacher accounts automatically and store them in LocalStorage if they not already exist.
This allow teachers to login without doing registration.

---

### utils.js
This file contains shared utility functions that used in many pages.
The main function get the currently logged in user from SessionStorage and used to protect pages based on user role.

---

### auth.js
This file handle user registration and login.

During registration, student data like username, password, grade, mobile number, and profile picture is saved in LocalStorage.
During login, the logged in user is stored in SessionStorage to track the active session.

---

### teacher-dashboard.js
This file control the teacher dashboard page.
It check if the logged in user is teacher and allow him to create exams, view existing exams, delete exams, and go to question management page.

---

### question-management.js
This file manage exam questions.
Teachers can add, edit, and delete questions, set answer choices, select the correct answer, set difficulty level, and question score.
Questions also can include optional images.

There is validation rule to make sure total exam score not exceed 100.

---

### student-profile.js
This file handle the student profile page.
It show student information, available exams, and completed exams with score and date.
Students can start quiz directly from this page.

---

### quiz.js
This file control the quiz process.
It handle question and answer shuffle, timer, score calculation, sound effects, and final result display.
Quiz results is saved to student profile in LocalStorage.

---

## Image Storage
Profile pictures and question images are converted to Base64 string using FileReader API.
These images stored as string inside LocalStorage not as real image files.

---

## LocalStorage and SessionStorage Usage
LocalStorage i am using it to store permanent data like users, exams, questions, and quiz results.
SessionStorage i used it to store the currently logged in user and it cleared when user logout or session end.

---

## Team Communication
email: mmohamedabdelm@gmail.com
