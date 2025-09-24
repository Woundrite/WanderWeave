document.addEventListener("DOMContentLoaded", async () => {
    const params = new URLSearchParams(window.location.search);
    const planId = params.get("id");

    if (!planId) {
        window.location.href = "/travel-plans";
        return;
    }

    try {
        const response = await fetch(`/api/plans/${planId}`);
        const plan = await response.json();

        if (!plan) {
            window.location.href = "/travel-plans";
            return;
        }

        // Update page title
        document.title = `${plan.title} - WanderWeave`;

        // Populate plan content
        document.getElementById("planTitle").textContent = plan.title;
        document.getElementById("planDestination").textContent =
            plan.destination;
        document.getElementById(
            "planDuration"
        ).textContent = `${plan.duration} days`;
        document.getElementById("planPrice").textContent = `$${plan.price}`;

        // Update SVG elements based on plan duration and destination
        updateSvgElements(plan);

        document.getElementById("planDescription").textContent =
            plan.description;

        // Populate inclusions
        const inclusionsList = document.getElementById("planInclusions");
        plan.inclusions.split("\n").forEach((item) => {
            if (item.trim()) {
                const li = document.createElement("li");
                li.textContent = item.trim();
                inclusionsList.appendChild(li);
            }
        });

        // Populate exclusions
        const exclusionsList = document.getElementById("planExclusions");
        plan.exclusions.split("\n").forEach((item) => {
            if (item.trim()) {
                const li = document.createElement("li");
                li.textContent = item.trim();
                exclusionsList.appendChild(li);
            }
        });

        // Populate itinerary
        const itineraryContainer = document.getElementById("planItinerary");
        plan.itinerary.forEach((day, index) => {
            const dayElement = document.createElement("div");
            dayElement.className = "bg-gray-50 rounded-lg p-6";
            dayElement.innerHTML = `
                <h3 class="text-lg font-semibold text-gray-900 mb-3">Day ${
                    index + 1
                }</h3>
                <p class="text-gray-700">${day.activities}</p>
            `;
            itineraryContainer.appendChild(dayElement);
        });

        // Load comments
        await loadComments(planId);
    } catch (error) {
        console.error("Error loading plan:", error);
    }
});

// Function to update SVG elements based on plan details
function updateSvgElements(plan) {
    const duration = parseInt(plan.duration);
    const destination = plan.destination;

    // Add destination markers based on plan duration
    const destinationMarkers = document.getElementById("destinationMarkers");
    if (destinationMarkers) {
        let markers = "";

        // Create different marker patterns based on duration
        if (duration <= 3) {
            // Short trip - single destination with small markers
            markers = `
                <circle cx="200" cy="100" r="8" fill="white" opacity="0.8" />
                <text x="200" y="85" text-anchor="middle" fill="white" font-size="10">${destination}</text>
            `;
        } else if (duration <= 7) {
            // Medium trip - two connected destinations
            markers = `
                <circle cx="180" cy="80" r="6" fill="white" opacity="0.8" />
                <circle cx="240" cy="120" r="6" fill="white" opacity="0.8" />
                <path d="M180,80 L240,120" stroke="white" stroke-width="2" stroke-dasharray="4 2" />
                <text x="180" y="70" text-anchor="middle" fill="white" font-size="10">Start</text>
                <text x="240" y="135" text-anchor="middle" fill="white" font-size="10">${destination}</text>
            `;
        } else {
            // Long trip - multiple connected destinations
            markers = `
                <circle cx="160" cy="60" r="5" fill="white" opacity="0.8" />
                <circle cx="200" cy="100" r="5" fill="white" opacity="0.8" />
                <circle cx="240" cy="80" r="5" fill="white" opacity="0.8" />
                <circle cx="280" cy="120" r="5" fill="white" opacity="0.8" />
                <path d="M160,60 L200,100 L240,80 L280,120" stroke="white" stroke-width="2" stroke-dasharray="4 2" />
                <text x="160" y="50" text-anchor="middle" fill="white" font-size="10">Start</text>
                <text x="280" y="135" text-anchor="middle" fill="white" font-size="10">${destination}</text>
            `;
        }

        destinationMarkers.innerHTML = markers;
    }

    // Additional SVG customizations based on plan price or other factors could be added here
}

async function loadComments(planId) {
    try {
        const response = await fetch(`/api/plans/${planId}/comments`);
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

    const token = localStorage.getItem("token");
    if (!token) {
        window.location.href = "/login";
        return;
    }

    const params = new URLSearchParams(window.location.search);
    const planId = params.get("id");
    const commentContent = document.getElementById("comment").value;

    try {
        const response = await fetch(`/api/plans/${planId}/comments`, {
            method: "POST",
            headers: {
                "Content-Type": "application/json",
                Authorization: `Bearer ${token}`,
            },
            body: JSON.stringify({ content: commentContent }),
        });

        if (response.ok) {
            document.getElementById("comment").value = "";
            await loadComments(planId);
        } else {
            throw new Error("Failed to post comment");
        }
    } catch (error) {
        console.error("Error posting comment:", error);
    }
});
