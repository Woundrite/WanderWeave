// Constants
const form = document.getElementById("createBlogForm");
const error = document.getElementById("blogError");

// Check authentication
document.addEventListener("DOMContentLoaded", () => {
    const token = localStorage.getItem("wanderweave_token");
    if (!token) {
        window.location.href = "/login.html";
        return;
    }
});

// Handle form submission
form.addEventListener("submit", async (e) => {
    e.preventDefault();
    error.textContent = "";

    const title = document.getElementById("title").value;
    const category = document.getElementById("category").value;
    const destination = document.getElementById("destination").value;
    const content = document.getElementById("content").value;
    const tags = document
        .getElementById("tags")
        .value.split(",")
        .map((tag) => tag.trim())
        .filter((tag) => tag);

    try {
        const token = localStorage.getItem("wanderweave_token");
        const user = JSON.parse(localStorage.getItem("wanderweave_user"));

        const response = await fetch(`${API_URL}/blogs`, {
            method: "POST",
            headers: {
                "Content-Type": "application/json",
                Authorization: `Token ${token}`,
            },
            body: JSON.stringify({
                title,
                category,
                destination,
                content,
                tags,
                authorId: user.id,
            }),
        });

        if (!response.ok) {
            const data = await response.json();
            throw new Error(data.message || "Failed to create blog");
        }

        // Redirect to the blogs page
        window.location.href = "/blogs.html";
    } catch (err) {
        error.textContent = err.message;
    }
});
