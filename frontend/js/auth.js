// Constants
const API_URL = "/api";
const TOKEN_KEY = "wanderweave_token";
const USER_KEY = "wanderweave_user";

// Utility functions
function setAuthToken(token) {
    localStorage.setItem(TOKEN_KEY, token);
}

function getAuthToken() {
    return localStorage.getItem(TOKEN_KEY);
}

function setUser(user) {
    localStorage.setItem(USER_KEY, JSON.stringify(user));
}

function getUser() {
    const user = localStorage.getItem(USER_KEY);
    return user ? JSON.parse(user) : null;
}

function clearAuth() {
    localStorage.removeItem(TOKEN_KEY);
    localStorage.removeItem(USER_KEY);
}

// API calls
async function login(email, password) {
    try {
        const response = await fetch(`${API_URL}/auth/login`, {
            method: "POST",
            headers: {
                "Content-Type": "application/json",
            },
            body: JSON.stringify({ email, password }),
        });

        if (!response.ok) {
            const error = await response.json();
            throw new Error(error.message || "Login failed");
        }

        const data = await response.json();
        setAuthToken(data.token);
        setUser(data.user);

        // Redirect to dashboard or home page
        window.location.href = "/";
    } catch (error) {
        throw error;
    }
}

async function signup(username, email, password) {
    try {
        const response = await fetch(`${API_URL}/auth/signup`, {
            method: "POST",
            headers: {
                "Content-Type": "application/json",
            },
            body: JSON.stringify({ username, email, password }),
        });

        if (!response.ok) {
            const error = await response.json();
            throw new Error(error.message || "Signup failed");
        }

        const data = await response.json();
        setAuthToken(data.token);
        setUser(data.user);

        // Redirect to dashboard or home page
        window.location.href = "/";
    } catch (error) {
        throw error;
    }
}

// Form handling
document.addEventListener("DOMContentLoaded", () => {
    // Update navigation based on auth status
    function updateNavigation() {
        const user = getUser();
        const token = getAuthToken();
        const navLinks = document.querySelector(".nav-links");

        if (navLinks) {
            if (user && token) {
                navLinks.innerHTML = `
                    <a href="/" class="text-gray-700 hover:text-indigo-600 font-medium">Home</a>
                    <a href="/blogs" class="text-gray-700 hover:text-indigo-600 font-medium">Blogs</a>
                    <a href="/travel-plans" class="text-gray-700 hover:text-indigo-600 font-medium">Travel Plans</a>
                    <a href="/create-blog" class="text-gray-700 hover:text-indigo-600 font-medium">Create Blog</a>
                    <a href="/create-plan" class="text-gray-700 hover:text-indigo-600 font-medium">Create Plan</a>
                    <a href="#" id="logoutBtn" class="bg-indigo-600 text-white px-4 py-2 rounded-md hover:bg-indigo-700 transition-colors">Logout (${user.username})</a>
                `;

                document
                    .getElementById("logoutBtn")
                    .addEventListener("click", (e) => {
                        e.preventDefault();
                        clearAuth();
                        alert("Logged out successfully");
                        window.location.href = "/";
                    });
            } else {
                navLinks.innerHTML = `
                    <a href="/" class="text-gray-700 hover:text-indigo-600 font-medium">Home</a>
                    <a href="/blogs" class="text-gray-700 hover:text-indigo-600 font-medium">Blogs</a>
                    <a href="/travel-plans" class="text-gray-700 hover:text-indigo-600 font-medium">Travel Plans</a>
                    <a href="/login" class="bg-indigo-600 text-white px-4 py-2 rounded-md hover:bg-indigo-700 transition-colors">Login</a>
                    <a href="/signup" class="border border-indigo-600 text-indigo-600 px-4 py-2 rounded-md hover:bg-indigo-600 hover:text-white transition-colors">Sign Up</a>
                `;
            }
        }
    }

    // Always update navigation on page load
    updateNavigation();

    const loginForm = document.getElementById("loginForm");
    const signupForm = document.getElementById("signupForm");
    const loginError = document.getElementById("loginError");
    const signupError = document.getElementById("signupError");

    if (loginForm) {
        loginForm.addEventListener("submit", async (e) => {
            e.preventDefault();
            loginError.textContent = "";

            const email = document.getElementById("email").value;
            const password = document.getElementById("password").value;

            try {
                await login(email, password);
            } catch (error) {
                loginError.textContent = error.message;
            }
        });
    }

    if (signupForm) {
        signupForm.addEventListener("submit", async (e) => {
            e.preventDefault();
            signupError.textContent = "";

            const username = document.getElementById("username").value;
            const email = document.getElementById("email").value;
            const password = document.getElementById("password").value;
            const confirmPassword =
                document.getElementById("confirmPassword").value;

            if (password !== confirmPassword) {
                signupError.textContent = "Passwords do not match";
                return;
            }

            try {
                await signup(username, email, password);
            } catch (error) {
                signupError.textContent = error.message;
            }
        });
    }
});
