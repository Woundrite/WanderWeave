// Check for authentication
if (!localStorage.getItem("wanderweave_token")) {
    window.location.href = "/login.html";
}

const createPlanForm = document.getElementById("createPlanForm");
const planError = document.getElementById("planError");
const itineraryDays = document.getElementById("itineraryDays");
const addDayBtn = document.getElementById("addDayBtn");

let dayCount = 0;

// Function to add a new day to the itinerary
function addDay() {
    dayCount++;
    const dayDiv = document.createElement("div");
    dayDiv.className =
        "bg-white rounded-lg shadow-sm p-6 border border-gray-200 hover:border-indigo-500 transition-colors space-y-4 relative";
    dayDiv.innerHTML = `
        <div class="flex items-center justify-between mb-2">
            <h4 class="text-lg font-semibold text-gray-900">Day ${dayCount}</h4>
            <button type="button" 
                class="text-gray-400 hover:text-red-500 focus:outline-none focus:text-red-500 transition-colors"
                onclick="removeDay(this)">
                <svg class="h-5 w-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M6 18L18 6M6 6l12 12" />
                </svg>
            </button>
        </div>
        <div class="space-y-2">
            <label for="day${dayCount}Title" class="block text-sm font-medium text-gray-700">Title</label>
            <input type="text" id="day${dayCount}Title" name="day${dayCount}Title" required
                placeholder="e.g., City Tour, Beach Day, Mountain Hiking"
                class="mt-1 block w-full px-3 py-2 border border-gray-300 rounded-md shadow-sm focus:outline-none focus:ring-indigo-500 focus:border-indigo-500 text-sm">
        </div>
        <div class="space-y-2">
            <label for="day${dayCount}Activities" class="block text-sm font-medium text-gray-700">Activities</label>
            <textarea id="day${dayCount}Activities" name="day${dayCount}Activities" rows="3" required
                placeholder="Describe the activities planned for this day..."
                class="mt-1 block w-full px-3 py-2 border border-gray-300 rounded-md shadow-sm focus:outline-none focus:ring-indigo-500 focus:border-indigo-500 text-sm"></textarea>
        </div>
    `;
    itineraryDays.appendChild(dayDiv);
}

// Function to remove a day from the itinerary
function removeDay(button) {
    button.parentElement.remove();
    // Reorder remaining days
    const days = document.querySelectorAll(".itinerary-day");
    days.forEach((day, index) => {
        day.querySelector("h4").textContent = `Day ${index + 1}`;
    });
    dayCount = days.length;
}

// Add first day by default
addDay();

// Add day button click handler
addDayBtn.addEventListener("click", addDay);

// Form submission handler
createPlanForm.addEventListener("submit", async (e) => {
    e.preventDefault();
    planError.textContent = "";

    try {
        // Gather itinerary data
        const itinerary = [];
        const days = document.querySelectorAll(".itinerary-day");
        days.forEach((day, index) => {
            itinerary.push({
                day: index + 1,
                title: document.getElementById(`day${index + 1}Title`).value,
                activities: document.getElementById(`day${index + 1}Activities`)
                    .value,
            });
        });

        const planData = {
            title: document.getElementById("title").value,
            destination: document.getElementById("destination").value,
            duration: parseInt(document.getElementById("duration").value),
            price: parseFloat(document.getElementById("price").value),
            description: document.getElementById("description").value,
            itinerary: itinerary,
            inclusions: document.getElementById("inclusions").value.split("\n"),
            exclusions: document.getElementById("exclusions").value.split("\n"),
            userId: localStorage.getItem("userId"),
        };

        const token = localStorage.getItem("wanderweave_token");

        const response = await fetch(`${API_URL}/plans`, {
            method: "POST",
            headers: {
                "Content-Type": "application/json",
                Authorization: `Token ${token}`,
            },
            body: JSON.stringify(planData),
        });

        if (!response.ok) {
            const data = await response.json();
            throw new Error(data.message || "Failed to create travel plan");
        }

        // Redirect to travel plans page on success
        window.location.href = "/travel-plans.html";
    } catch (error) {
        planError.textContent = error.message;
    }
});

// Update duration input to match itinerary days
document.getElementById("duration").addEventListener("change", (e) => {
    const duration = parseInt(e.target.value);
    while (dayCount < duration) {
        addDay();
    }
    while (dayCount > duration) {
        const days = document.querySelectorAll(".itinerary-day");
        days[days.length - 1].remove();
        dayCount--;
    }
});
