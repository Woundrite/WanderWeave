function getUser() {
    const user = localStorage.getItem(USER_KEY);
    return user ? JSON.parse(user) : null;
}

function getAuthToken() {
    return localStorage.getItem(TOKEN_KEY);
}

document.addEventListener("DOMContentLoaded", () => {
    // Update navigation based on auth status
    function updateNavigation() {
        const user = getUser();
        const token = getAuthToken();
        const navLinks = document.querySelector(".nav-links");

        if (navLinks) {
            if (user && token) {
                navLinks.innerHTML = `
                    <a href="/">Home</a>
                    <a href="/blogs">Blogs</a>
                    <a href="/travel-plans">Travel Plans</a>
                    <a href="/create-blog">Create Blog</a>
                    <a href="/create-plan">Create Plan</a>
                    <a href="#" id="logoutBtn">Logout (${user.username})</a>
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
                    <a href="/">Home</a>
                    <a href="/blogs">Blogs</a>
                    <a href="/travel-plans">Travel Plans</a>
                    <a href="/login" class="auth-link">Login</a>
                    <a href="/signup" class="auth-link">Sign Up</a>
                `;
            }
        }
    }

    updateNavigation();
});
