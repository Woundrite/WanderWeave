document.addEventListener("DOMContentLoaded", async () => {
    const params = new URLSearchParams(window.location.search);
    const blogId = params.get("id");

    if (!blogId) {
        window.location.href = "/blogs";
        return;
    }

    try {
        const response = await fetch(`/api/blogs/${blogId}`);
        const blog = await response.json();

        if (!blog) {
            window.location.href = "/blogs";
            return;
        }

        // Update page title
        document.title = `${blog.title} - WanderWeave`;

        // Populate blog content
        document.getElementById("blogTitle").textContent = blog.title;
        document.getElementById("blogAuthor").textContent = `By ${blog.author}`;
        document.getElementById("blogDate").textContent = new Date(
            blog.date
        ).toLocaleDateString();

        // Add category badge based on blog category
        updateCategoryBadge(blog.category);

        // Convert markdown to HTML if needed
        document.getElementById("blogContent").innerHTML = blog.content;

        // Load comments
        await loadComments(blogId);
    } catch (error) {
        console.error("Error loading blog:", error);
    }
});

// Function to update the SVG and badge based on blog category
function updateCategoryBadge(category) {
    const categoryBadge = document.getElementById("blogCategoryBadge");
    let badgeIcon = "";

    // Set category icon based on category
    if (category === "adventure") {
        badgeIcon = `<svg xmlns="http://www.w3.org/2000/svg" class="h-6 w-6 text-white" fill="none" viewBox="0 0 24 24" stroke="currentColor">
            <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M5 3v4M3 5h4M6 17v4m-2-2h4m5-16l2.286 6.857L21 12l-5.714 2.143L13 21l-2.286-6.857L5 12l5.714-2.143L13 3z" />
        </svg>`;
    } else if (category === "culture") {
        badgeIcon = `<svg xmlns="http://www.w3.org/2000/svg" class="h-6 w-6 text-white" fill="none" viewBox="0 0 24 24" stroke="currentColor">
            <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M19 21V5a2 2 0 00-2-2H7a2 2 0 00-2 2v16m14 0h2m-2 0h-5m-9 0H3m2 0h5M9 7h1m-1 4h1m4-4h1m-1 4h1m-5 10v-5a1 1 0 011-1h2a1 1 0 011 1v5m-4 0h4" />
        </svg>`;
    } else if (category === "food") {
        badgeIcon = `<svg xmlns="http://www.w3.org/2000/svg" class="h-6 w-6 text-white" fill="none" viewBox="0 0 24 24" stroke="currentColor">
            <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M12 8v13m0-13V6a2 2 0 112 2h-2zm0 0V5.5A2.5 2.5 0 109.5 8H12zm-7 4h14M5 12a2 2 0 110-4h14a2 2 0 110 4M5 12v7a2 2 0 002 2h10a2 2 0 002-2v-7" />
        </svg>`;
    } else {
        badgeIcon = `<svg xmlns="http://www.w3.org/2000/svg" class="h-6 w-6 text-white" fill="none" viewBox="0 0 24 24" stroke="currentColor">
            <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M13 16h-1v-4h-1m1-4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
        </svg>`;
    }

    categoryBadge.innerHTML = badgeIcon;

    // Update the SVG pattern if needed
    const categoryIcon = document.getElementById("categoryIcon");
    if (categoryIcon) {
        if (category === "adventure") {
            categoryIcon.innerHTML = `
                <path d="M0,0 L20,0 L10,-15 Z" stroke="white" stroke-width="1" fill="white" opacity="0.6" />
                <path d="M30,0 L50,0 L40,-15 Z" stroke="white" stroke-width="1" fill="white" opacity="0.6" />
            `;
        } else if (category === "culture") {
            categoryIcon.innerHTML = `
                <rect x="0" y="-20" width="15" height="15" stroke="white" stroke-width="1" fill="white" opacity="0.6" />
                <rect x="25" y="-20" width="15" height="15" stroke="white" stroke-width="1" fill="white" opacity="0.6" />
            `;
        } else if (category === "food") {
            categoryIcon.innerHTML = `
                <circle cx="10" cy="-10" r="8" stroke="white" stroke-width="1" fill="white" opacity="0.6" />
                <circle cx="35" cy="-10" r="8" stroke="white" stroke-width="1" fill="white" opacity="0.6" />
            `;
        } else {
            categoryIcon.innerHTML = `
                <path d="M0,-10 L20,-10 L10,-25 Z" stroke="white" stroke-width="1" fill="white" opacity="0.6" />
                <path d="M30,-10 L50,-10 L40,-25 Z" stroke="white" stroke-width="1" fill="white" opacity="0.6" />
            `;
        }
    }
}

async function loadComments(blogId) {
    try {
        const response = await fetch(`/api/blogs/${blogId}/comments`);
        const comments = await response.json();
        const commentsSection = document.getElementById("commentsSection");
        commentsSection.innerHTML = "";

        comments.forEach((comment) => {
            const commentElement = document.createElement("div");
            commentElement.className = "bg-gray-50 p-4 rounded-lg";
            commentElement.innerHTML = `
                <div class="flex items-center mb-2">
                    <span class="font-medium text-gray-900">${
                        comment.author
                    }</span>
                    <span class="text-gray-500 text-sm ml-2">${new Date(
                        comment.date
                    ).toLocaleDateString()}</span>
                </div>
                <p class="text-gray-700">${comment.content}</p>
            `;
            commentsSection.appendChild(commentElement);
        });
    } catch (error) {
        console.error("Error loading comments:", error);
    }
}

// Handle comment submission
document.getElementById("commentForm").addEventListener("submit", async (e) => {
    e.preventDefault();

    const token = localStorage.getItem("wanderweave_token");
    if (!token) {
        window.location.href = "/login";
        return;
    }

    const params = new URLSearchParams(window.location.search);
    const blogId = params.get("id");
    const commentContent = document.getElementById("comment").value;

    try {
        const response = await fetch(`/api/blogs/${blogId}/comments`, {
            method: "POST",
            headers: {
                "Content-Type": "application/json",
                Authorization: `Bearer ${token}`,
            },
            body: JSON.stringify({ content: commentContent }),
        });

        if (response.ok) {
            document.getElementById("comment").value = "";
            await loadComments(blogId);
        } else {
            throw new Error("Failed to post comment");
        }
    } catch (error) {
        console.error("Error posting comment:", error);
    }
});
