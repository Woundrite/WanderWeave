// Constants
const plansContainer = document.getElementById("plansList");
const loading = document.getElementById("loading");
const error = document.getElementById("error");
const searchInput = document.getElementById("searchPlans");
const filterDuration = document.getElementById("filterDuration");
const filterBudget = document.getElementById("filterBudget");

let plans = [];
let filteredPlans = [];

// Fetch plans from API
async function fetchPlans() {
    try {
        loading.style.display = "block";
        error.style.display = "none";

        const response = await fetch("/api/plans");
        if (!response.ok) throw new Error("Failed to fetch travel plans");

        plans = await response.json();
        filteredPlans = [...plans];
        renderPlans(filteredPlans);
    } catch (err) {
        error.textContent = err.message;
        error.style.display = "block";
    } finally {
        loading.style.display = "none";
    }
}

// Render plans to the page
function renderPlans(plansToRender) {
    const currentUser = JSON.parse(localStorage.getItem("wanderweave_user"));

    plansContainer.innerHTML = plansToRender
        .map(
            (plan) => `
        <article class="bg-white rounded-lg shadow-md overflow-hidden hover:shadow-lg transition-shadow">
            <div class="relative">
                <a href="/plan-details.html?id=${plan.id}">
                    <div class="w-full h-48 bg-gradient-to-br from-teal-500 to-blue-600 overflow-hidden">
                        <!-- SVG Pattern Background -->
                        <div class="absolute inset-0 opacity-20">
                            <svg width="100%" height="100%" xmlns="http://www.w3.org/2000/svg">
                                <defs>
                                    <pattern id="dots-${
                                        plan.id
                                    }" patternUnits="userSpaceOnUse" width="30" height="30" patternTransform="rotate(45)">
                                        <rect width="100%" height="100%" fill="none"/>
                                        <circle cx="15" cy="15" r="1.5" fill="white" />
                                        <circle cx="5" cy="5" r="1" fill="white" />
                                        <circle cx="25" cy="25" r="1" fill="white" />
                                    </pattern>
                                </defs>
                                <rect width="100%" height="100%" fill="url(#dots-${
                                    plan.id
                                })" />
                                
                                <!-- Travel Route Representation -->
                                <g stroke="white" stroke-width="1.5" fill="none" opacity="0.6">
                                    <path d="M20,25 C50,10 80,40 110,25" />
                                    <circle cx="20" cy="25" r="4" />
                                    <circle cx="110" cy="25" r="4" />
                                </g>
                                
                                <!-- Duration-based decorative elements -->
                                ${
                                    parseInt(plan.duration) <= 3
                                        ? `<circle cx="75" cy="70" r="15" stroke="white" stroke-width="1" fill="none" />`
                                        : parseInt(plan.duration) <= 7
                                        ? `<path d="M50,70 L75,55 L100,70 L75,85 Z" stroke="white" stroke-width="1" fill="none" />`
                                        : `<path d="M40,70 L60,50 L80,70 L100,50 L120,70" stroke="white" stroke-width="1" fill="none" />`
                                }
                            </svg>
                        </div>
                        
                        <!-- Plan Duration Icon -->
                        <div class="absolute top-4 right-4 bg-white bg-opacity-20 backdrop-blur-sm rounded-full p-3">
                            <svg xmlns="http://www.w3.org/2000/svg" class="h-6 w-6 text-white" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                                <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z" />
                            </svg>
                        </div>
                        
                        <div class="absolute inset-0 bg-black bg-opacity-30">
                            <div class="absolute bottom-0 left-0 p-4 text-white">
                                <h3 class="text-xl font-bold">${plan.title}</h3>
                                <p class="text-sm">${
                                    plan.description
                                        ? plan.description.substring(0, 100) +
                                          "..."
                                        : ""
                                }</p>
                            </div>
                        </div>
                    </div>
                </a>
            </div>
            <div class="p-4">
                <div class="flex justify-between items-center mb-2">
                    <span class="text-gray-600">📍 ${plan.destination}</span>
                    <span class="text-indigo-600 font-semibold">${
                        plan.duration
                    } days</span>
                </div>
                <div class="flex justify-between items-center">
                    <span class="text-gray-800 font-bold">$${plan.price}</span>
                    ${
                        plan.userId === currentUser?.id
                            ? `<div class="space-x-2">
                            <button onclick="editPlan('${plan.id}')" class="px-3 py-1 bg-indigo-100 text-indigo-700 rounded-md hover:bg-indigo-200">Edit</button>
                            <button onclick="deletePlan('${plan.id}')" class="px-3 py-1 bg-red-100 text-red-700 rounded-md hover:bg-red-200">Delete</button>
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

// Delete plan
async function deletePlan(planId) {
    if (!confirm("Are you sure you want to delete this travel plan?")) return;

    try {
        const token = localStorage.getItem("wanderweave_token");
        const response = await fetch(`/api/plans/${planId}`, {
            method: "DELETE",
            headers: {
                Authorization: `Bearer ${token}`,
            },
        });

        if (!response.ok) throw new Error("Failed to delete travel plan");

        plans = plans.filter((plan) => plan.id !== planId);
        filteredPlans = filteredPlans.filter((plan) => plan.id !== planId);
        renderPlans(filteredPlans);
    } catch (err) {
        alert(err.message);
    }
}

// Edit plan
function editPlan(planId) {
    window.location.href = `/edit-plan.html?id=${planId}`;
}

// Filter and search functionality
function filterPlans() {
    const searchTerm = searchInput.value.toLowerCase();
    const duration = filterDuration.value;
    const budget = filterBudget.value;

    filteredPlans = plans.filter((plan) => {
        const matchesSearch =
            plan.title.toLowerCase().includes(searchTerm) ||
            plan.destination.toLowerCase().includes(searchTerm) ||
            (plan.description &&
                plan.description.toLowerCase().includes(searchTerm));

        let matchesDuration = true;
        if (duration) {
            const [min, max] = duration.split("-");
            if (max === "+") {
                matchesDuration = plan.duration >= parseInt(min);
            } else {
                matchesDuration =
                    plan.duration >= parseInt(min) &&
                    plan.duration <= parseInt(max);
            }
        }

        const matchesBudget = !budget || plan.budget === budget;

        return matchesSearch && matchesDuration && matchesBudget;
    });

    renderPlans(filteredPlans);
}

// Event listeners
document.addEventListener("DOMContentLoaded", () => {
    fetchPlans();

    searchInput.addEventListener("input", filterPlans);
    filterDuration.addEventListener("change", filterPlans);
    filterBudget.addEventListener("change", filterPlans);
});
