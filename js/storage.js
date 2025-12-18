// This file will handle all interactions with the browser's LocalStorage.
// We will use it to get and set data like users, exams, etc.

/*
=====================================
LocalStorage Data Structure
=====================================

// Key: 'users'
// Value: Array of user objects
[
    {
        id: 1, // Unique ID for the user
        username: 'student1',
        password: 'password123',
        role: 'student',
        grade: 1, // 1, 2, or 3
        mobile: '1234567890',
        profilePicture: 'base64_encoded_string',
        completedExams: [
            {
                examId: 101,
                examName: 'Animal Basics',
                score: 85,
                date: '2023-10-26'
            }
        ]
    },
    {
        id: 2,
        username: 'teacher1',
        password: 'teacherpass',
        role: 'teacher'
    }
]

// Key: 'exams'
// Value: Array of exam objects
[
    {
        id: 101,
        name: 'Animal Basics',
        duration: 20, // in minutes
        totalScore: 100,
        assignedTo: [1], // Array of student IDs
        questions: [
            {
                id: 1,
                text: 'What is the largest mammal?',
                image: 'base64_encoded_string_or_null',
                choices: ['Elephant', 'Blue Whale', 'Giraffe', 'Hippo'],
                correctAnswer: 'Blue Whale',
                difficulty: 'Easy',
                score: 10
            },
            // ... more questions
        ]
    }
]

*/

// This function will run once to set up initial data, like teacher accounts.
function initializeData() {
    const users = JSON.parse(localStorage.getItem('users')) || [];

    // Pre-defined teacher accounts
    const teachers = [
        {
            id: 1001, // Using a higher number to avoid clashes with student IDs
            username: 'teacher1',
            password: 'teacherpass',
            role: 'teacher'
        },
        {
            id: 1002,
            username: 'teacher2',
            password: 'teacherpass',
            role: 'teacher'
        }
    ];

    // Add teachers only if they don't already exist
    teachers.forEach(teacher => {
        const teacherExists = users.find(user => user.username === teacher.username);
        if (!teacherExists) {
            users.push(teacher);
        }
    });

    localStorage.setItem('users', JSON.stringify(users));
}

// Run the initialization function when the script loads.
// This ensures the teacher accounts are always available.
initializeData();

