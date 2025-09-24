// API endpoints
const API_URL = "http://localhost:3000/api";

// Utility functions
async function fetchAPI(endpoint, options = {}) {
    try {
        const response = await fetch(`${API_URL}${endpoint}`, {
            ...options,
            headers: {
                "Content-Type": "application/json",
                ...options.headers,
            },
        });
        return await response.json();
    } catch (error) {
        console.error("API Error:", error);
        throw error;
    }
}

// Load featured blogs
async function loadFeaturedBlogs() {
    try {
        const blogs = await fetchAPI("/blogs/featured");
        const blogsContainer = document.getElementById("featuredBlogs");

        blogs.forEach((blog) => {
            const blogElement = createBlogCard(blog);
            blogsContainer.appendChild(blogElement);
        });
    } catch (error) {
        console.error("Error loading featured blogs:", error);
    }
}

// Load popular travel plans
async function loadPopularPlans() {
    try {
        const plans = await fetchAPI("/plans");
        console.log(plans);
        const plansContainer = document.getElementById("popularPlans");

        plans.forEach((plan) => {
            const planElement = createPlanCard(plan);
            plansContainer.appendChild(planElement);
        });
    } catch (error) {
        console.error("Error loading popular plans:", error);
    }
}

// Create blog card element
function createBlogCard(blog) {
    const article = document.createElement("article");
    article.className =
        "bg-white rounded-lg shadow-md overflow-hidden hover:shadow-lg transition-shadow";

    // Create excerpt from content if not provided
    const excerpt =
        blog.excerpt ||
        blog.content?.substring(0, 150) + "..." ||
        "No content available";

    article.innerHTML = `
        <div class="w-full h-48 flex items-center justify-center bg-indigo-50">
            <!-- Inline SVG placeholder -->
            <svg width="80" height="80" viewBox="0 0 80 80">
                <rect width="80" height="80" rx="16" fill="#4F46E5" opacity="0.08"/>
                <circle cx="40" cy="40" r="24" fill="#7C3AED" opacity="0.12"/>
                <text x="40" y="46" text-anchor="middle" font-size="16" fill="#4F46E5">Blog</text>
            </svg>
        </div>
        <div class="p-6">
            <h3 class="text-xl font-bold text-gray-900 mb-2">${
                blog.title || "Untitled"
            }</h3>
            <p class="text-gray-600 mb-4 line-clamp-2">${excerpt}</p>
            <div class="flex justify-between items-center text-sm text-gray-500">
                <span class="flex items-center">
                    <svg class="w-4 h-4 mr-2" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M16 7a4 4 0 11-8 0 4 4 0 018 0zM12 14a7 7 0 00-7 7h14a7 7 0 00-7-7z" />
                    </svg>
                    ${blog.author || "Anonymous"}
                </span>
                <span class="flex items-center">
                    <svg class="w-4 h-4 mr-2" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M8 7V3m8 4V3m-9 8h10M5 21h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v12a2 2 0 002 2z" />
                    </svg>
                    ${new Date(
                        blog.createdAt || blog.date
                    ).toLocaleDateString()}
                </span>
            </div>
        </div>
    `;
    return article;
}

// Create travel plan card element
function createPlanCard(plan) {
    const article = document.createElement("article");
    article.className =
        "bg-white rounded-lg shadow-md overflow-hidden hover:shadow-lg transition-shadow";
    article.innerHTML = `
        <div class="w-full h-48 flex items-center justify-center bg-purple-50">
            <!-- Inline SVG placeholder -->
            <svg width="80" height="80" viewBox="0 0 80 80">
                <rect width="80" height="80" rx="16" fill="#7C3AED" opacity="0.08"/>
                <circle cx="40" cy="40" r="24" fill="#4F46E5" opacity="0.12"/>
                <text x="40" y="46" text-anchor="middle" font-size="16" fill="#7C3AED">Plan</text>
            </svg>
        </div>
        <div class="p-6">
            <h3 class="text-xl font-bold text-gray-900 mb-2">${
                plan.destination || "Unknown Destination"
            }</h3>
            <p class="text-gray-600 mb-4 line-clamp-2">${
                plan.description || "No description available"
            }</p>
            <div class="flex justify-between items-center text-sm">
                <span class="flex items-center text-indigo-600 font-medium">
                    <svg class="w-4 h-4 mr-2" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z" />
                    </svg>
                    ${plan.duration || "?"} days
                </span>
                <span class="flex items-center bg-indigo-100 text-indigo-800 px-3 py-1 rounded-full">
                    <svg class="w-4 h-4 mr-1" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M12 8c-1.657 0-3 .895-3 2s1.343 2 3 2 3 .895 3 2-1.343 2-3 2m0-8c1.11 0 2.08.402 2.599 1M12 8V7m0 1v8m0 0v1m0-1c-1.11 0-2.08-.402-2.599-1M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
                    </svg>
                    $${plan.price || "0"}
                </span>
            </div>
        </div>
    `;
    return article;
}

// Initialize the application
document.addEventListener("DOMContentLoaded", () => {
    // Update navigation if the function is available
    if (typeof window.updateNavigation === "function") {
        window.updateNavigation();
    }

    // Load content if the containers exist
    const featuredBlogsContainer = document.getElementById("featuredBlogs");
    const popularPlansContainer = document.getElementById("popularPlans");

    if (featuredBlogsContainer) {
        loadFeaturedBlogs();
    }
    if (popularPlansContainer) {
        loadPopularPlans();
    }
});
