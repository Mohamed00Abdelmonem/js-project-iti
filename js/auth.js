// This file will handle registration and login logic.

// Function to handle login
function handleLogin(event) {
    event.preventDefault();

    const username = document.getElementById('username').value;
    const password = document.getElementById('password').value;

    if (!username || !password) {
        alert('Please enter both username and password.');
        return;
    }

    const users = JSON.parse(localStorage.getItem('users')) || [];

    // Find a user with matching username and password
    const foundUser = users.find(user => user.username === username && user.password === password);

    if (foundUser) {
        // Store the logged-in user's info in session storage to use across pages
        sessionStorage.setItem('loggedInUser', JSON.stringify(foundUser));

        alert(`Welcome, ${foundUser.username}!`);

        // Redirect based on user role
        if (foundUser.role === 'teacher') {
            window.location.href = 'teacher-dashboard.html';
        } else {
            window.location.href = 'student-profile.html';
        }
    } else {
        alert('Invalid username or password.');
    }
}


// Wait for the DOM to be fully loaded before running the script
document.addEventListener('DOMContentLoaded', () => {
    // Check if we are on the registration page by looking for the form
    const registerForm = document.getElementById('register-form');

    if (registerForm) {
        const previewImage = document.getElementById('preview-image');
        const profilePictureInput = document.getElementById('profile-picture');

        // This function shows a preview of the profile picture when the user selects a file.
        profilePictureInput.addEventListener('change', () => {
            const file = profilePictureInput.files[0];
            if (file) {
                // FileReader is a built-in JavaScript object that can read files.
                const reader = new FileReader();

                // When the reader finishes loading the file, this event will fire.
                reader.onload = (e) => {
                    // e.target.result contains the file content as a Base64 string.
                    previewImage.src = e.target.result;
                    previewImage.style.display = 'block'; // Make the preview image visible
                };

                // This starts reading the file. The result will be a Base64 encoded URL.
                reader.readAsDataURL(file);
            }
        });

        // Add an event listener for the form submission
        registerForm.addEventListener('submit', (event) => {
            // Prevent the form from submitting the default way (which would refresh the page)
            event.preventDefault();

            // Get the values from the form fields
            const username = document.getElementById('username').value;
            const password = document.getElementById('password').value;
            const grade = document.getElementById('grade').value;
            const mobile = document.getElementById('mobile').value;
            // Get the Base64 string from the preview image source
            const profilePicture = previewImage.src.startsWith('data:image') ? previewImage.src : '';

            // --- Simple Validation ---
            if (!username || !password || !grade || !mobile) {
                alert('Please fill in all required fields.');
                return;
            }

            // Get existing users from LocalStorage, or initialize an empty array if none exist
            // JSON.parse turns the string from LocalStorage back into a JavaScript array/object
            const users = JSON.parse(localStorage.getItem('users')) || [];

            // Check if the username is already taken
            const userExists = users.find(user => user.username === username);
            if (userExists) {
                alert('Username already taken. Please choose another one.');
                return;
            }

            // Create a new user object for the student
            const newUser = {
                // Generate a new unique ID. If no users, start with 1.
                id: users.length > 0 ? Math.max(...users.map(u => u.id)) + 1 : 1,
                username: username,
                password: password, // In a real app, NEVER store plain text passwords!
                role: 'student',
                grade: parseInt(grade), // Convert grade to a number
                mobile: mobile,
                profilePicture: profilePicture,
                completedExams: [] // Initialize with an empty array of completed exams
            };

            // Add the new user to the array
            users.push(newUser);

            // Save the updated users array back to LocalStorage
            // JSON.stringify turns the JavaScript object/array into a string for storage
            localStorage.setItem('users', JSON.stringify(users));

            // Notify the user and redirect to the login page
            alert('Registration successful! You can now log in.');
            window.location.href = 'login.html';
        });
    }

    // Check if we are on the login page
    const loginForm = document.getElementById('login-form');
    if (loginForm) {
        loginForm.addEventListener('submit', handleLogin);
    }
});
