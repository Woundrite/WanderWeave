// Constants
const blogsContainer = document.getElementById("blogsList");
const loading = document.getElementById("loading");
const error = document.getElementById("error");
const searchInput = document.getElementById("searchBlogs");
const filterCategory = document.getElementById("filterCategory");

let blogs = [];
let filteredBlogs = [];

// Fetch blogs from API
async function fetchBlogs() {
    try {
        loading.style.display = "block";
        error.style.display = "none";

        const response = await fetch(`/api/blogs`);
        if (!response.ok) throw new Error("Failed to fetch blogs");

        blogs = await response.json();
        filteredBlogs = [...blogs];
        renderBlogs(filteredBlogs);
    } catch (err) {
        error.textContent = err.message;
        error.style.display = "block";
    } finally {
        loading.style.display = "none";
    }
}

// Render blogs to the page
function renderBlogs(blogsToRender) {
    const currentUser = JSON.parse(localStorage.getItem("wanderweave_user"));

    blogsContainer.innerHTML = blogsToRender
        .map(
            (blog) => `
        <article class="bg-white rounded-lg shadow-md overflow-hidden hover:shadow-lg transition-shadow">
            <a href="/blog-details.html?id=${blog.id}" class="block">
                <div class="relative">
                    <div class="w-full h-48 bg-gradient-to-br from-indigo-500 to-purple-600 overflow-hidden">
                        <!-- SVG Pattern Background -->
                        <div class="absolute inset-0 opacity-20">
                            <svg width="100%" height="100%" xmlns="http://www.w3.org/2000/svg">
                                <defs>
                                    <pattern id="pattern-${
                                        blog.id
                                    }" patternUnits="userSpaceOnUse" width="40" height="40" patternTransform="rotate(45)">
                                        <rect width="100%" height="100%" fill="none"/>
                                        <circle cx="20" cy="20" r="2" fill="white" />
                                        <circle cx="10" cy="10" r="1" fill="white" />
                                        <circle cx="30" cy="30" r="1.5" fill="white" />
                                        <circle cx="10" cy="30" r="1.5" fill="white" />
                                        <circle cx="30" cy="10" r="1" fill="white" />
                                    </pattern>
                                </defs>
                                <rect width="100%" height="100%" fill="url(#pattern-${
                                    blog.id
                                })" />
                                
                                <!-- Abstract decorative elements based on blog category -->
                                ${
                                    blog.category === "adventure"
                                        ? `<path d="M10,40 Q30,20 50,40 T90,40" stroke="white" stroke-width="1" fill="none" />
                                <path d="M130,20 Q150,40 170,20" stroke="white" stroke-width="1" fill="none" />
                                <circle cx="35" cy="30" r="4" fill="white" opacity="0.5" />
                                <circle cx="80" cy="25" r="3" fill="white" opacity="0.5" />`
                                        : blog.category === "culture"
                                        ? `<rect x="20" y="20" width="15" height="15" stroke="white" stroke-width="1" fill="none" />
                                <rect x="70" y="25" width="10" height="10" stroke="white" stroke-width="1" fill="none" />
                                <rect x="120" y="15" width="20" height="20" stroke="white" stroke-width="1" fill="none" />`
                                        : blog.category === "food"
                                        ? `<circle cx="30" cy="25" r="8" stroke="white" stroke-width="1" fill="none" />
                                <circle cx="90" cy="30" r="6" stroke="white" stroke-width="1" fill="none" />
                                <circle cx="150" cy="20" r="10" stroke="white" stroke-width="1" fill="none" />`
                                        : `<path d="M10,30 L30,30 L20,10 Z" stroke="white" stroke-width="1" fill="none" />
                                <path d="M60,10 L80,10 L70,30 Z" stroke="white" stroke-width="1" fill="none" />
                                <path d="M110,30 L130,30 L120,10 Z" stroke="white" stroke-width="1" fill="none" />`
                                }
                            </svg>
                        </div>
                        
                        <!-- Blog Category Icon -->
                        <div class="absolute top-4 right-4 bg-white bg-opacity-20 backdrop-blur-sm rounded-full p-3">
                            ${
                                blog.category === "adventure"
                                    ? `<svg xmlns="http://www.w3.org/2000/svg" class="h-6 w-6 text-white" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                                <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M5 3v4M3 5h4M6 17v4m-2-2h4m5-16l2.286 6.857L21 12l-5.714 2.143L13 21l-2.286-6.857L5 12l5.714-2.143L13 3z" />
                            </svg>`
                                    : blog.category === "culture"
                                    ? `<svg xmlns="http://www.w3.org/2000/svg" class="h-6 w-6 text-white" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                                <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M19 21V5a2 2 0 00-2-2H7a2 2 0 00-2 2v16m14 0h2m-2 0h-5m-9 0H3m2 0h5M9 7h1m-1 4h1m4-4h1m-1 4h1m-5 10v-5a1 1 0 011-1h2a1 1 0 011 1v5m-4 0h4" />
                            </svg>`
                                    : blog.category === "food"
                                    ? `<svg xmlns="http://www.w3.org/2000/svg" class="h-6 w-6 text-white" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                                <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M12 8v13m0-13V6a2 2 0 112 2h-2zm0 0V5.5A2.5 2.5 0 109.5 8H12zm-7 4h14M5 12a2 2 0 110-4h14a2 2 0 110 4M5 12v7a2 2 0 002 2h10a2 2 0 002-2v-7" />
                            </svg>`
                                    : `<svg xmlns="http://www.w3.org/2000/svg" class="h-6 w-6 text-white" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                                <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M13 16h-1v-4h-1m1-4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
                            </svg>`
                            }
                        </div>
                        
                        <div class="absolute inset-0 bg-black bg-opacity-30">
                            <div class="absolute bottom-0 left-0 p-4 text-white">
                                <h3 class="text-xl font-bold">${blog.title}</h3>
                                <p class="text-sm opacity-90">${
                                    blog.content
                                        ? blog.content.substring(0, 100) + "..."
                                        : ""
                                }</p>
                            </div>
                        </div>
                    </div>
                </div>
            </a>
            <div class="p-4">
                <div class="flex justify-between items-center mb-2">
                    ${
                        blog.destination
                            ? `<span class="text-gray-600">📍 ${blog.destination}</span>`
                            : ""
                    }
                    ${
                        blog.category
                            ? `<span class="bg-indigo-100 text-indigo-800 px-3 py-1 rounded-full text-sm">${blog.category}</span>`
                            : ""
                    }
                </div>
                <div class="flex justify-between items-center">
                    <span class="text-gray-500 text-sm">❤️ ${
                        blog.likes || 0
                    } likes</span>
                    ${
                        blog.userId === currentUser?.id
                            ? `<div class="space-x-2">
                                <button onclick="editBlog('${blog.id}')" 
                                    class="px-3 py-1 bg-indigo-100 text-indigo-700 rounded-md hover:bg-indigo-200">
                                    Edit
                                </button>
                                <button onclick="deleteBlog('${blog.id}')" 
                                    class="px-3 py-1 bg-red-100 text-red-700 rounded-md hover:bg-red-200">
                                    Delete
                                </button>
                            </div>`
                            : ""
                    }
                </div>
            </div>
        </article>
    `
        )
        .join("");
}

// Delete blog
async function deleteBlog(blogId) {
    if (!confirm("Are you sure you want to delete this blog?")) return;

    try {
        const token = localStorage.getItem("wanderweave_token");
        const response = await fetch(`/api/blogs/${blogId}`, {
            method: "DELETE",
            headers: {
                Authorization: `Bearer ${token}`,
            },
        });

        if (!response.ok) throw new Error("Failed to delete blog");

        blogs = blogs.filter((blog) => blog.id !== blogId);
        filteredBlogs = filteredBlogs.filter((blog) => blog.id !== blogId);
        renderBlogs(filteredBlogs);
    } catch (err) {
        alert(err.message);
    }
}

// Edit blog
function editBlog(blogId) {
    window.location.href = `/edit-blog.html?id=${blogId}`;
}

// Filter and search functionality
function filterBlogs() {
    const searchTerm = searchInput.value.toLowerCase();
    const category = filterCategory.value;

    filteredBlogs = blogs.filter((blog) => {
        const matchesSearch =
            blog.title.toLowerCase().includes(searchTerm) ||
            (blog.content && blog.content.toLowerCase().includes(searchTerm)) ||
            (blog.destination &&
                blog.destination.toLowerCase().includes(searchTerm));

        const matchesCategory = !category || blog.category === category;

        return matchesSearch && matchesCategory;
    });

    renderBlogs(filteredBlogs);
}

// Event listeners
document.addEventListener("DOMContentLoaded", () => {
    fetchBlogs();

    searchInput.addEventListener("input", filterBlogs);
    filterCategory.addEventListener("change", filterBlogs);
});
