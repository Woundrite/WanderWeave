const fs = require("fs").promises;
const path = require("path");
const { generateId } = require("../utils/requestParser");

// In-memory database simulation
let travelPlans = [];

// Load travel plans from file on startup
async function loadTravelPlans() {
    try {
        const data = await fs.readFile(
            path.join(__dirname, "../data/travelPlans.json"),
            "utf8"
        );
        travelPlans = JSON.parse(data);
    } catch (error) {
        travelPlans = [];
    }
}

// Save travel plans to file
async function saveTravelPlans() {
    await fs.writeFile(
        path.join(__dirname, "../data/travelPlans.json"),
        JSON.stringify(travelPlans, null, 2)
    );
}

// Initialize travel plans data
loadTravelPlans().catch((err) =>
    console.error("Error loading travel plans:", err)
);

async function handleTravelPlanRoutes(req, res) {
    const url = new URL(req.url, `http://${req.headers.host}`);
    const pathname = url.pathname;

    // GET /api/travel-plans - List all travel plans
    if (req.method === "GET" && pathname === "/api/travel-plans") {
        res.writeHead(200, { "Content-Type": "application/json" });
        res.end(JSON.stringify(travelPlans));
        return;
    }

    // POST /api/travel-plans - Create new travel plan
    if (req.method === "POST" && pathname === "/api/travel-plans") {
        const {
            title,
            description,
            destination,
            duration,
            price,
            authorId,
            itinerary = [],
        } = req.body;

        if (
            !title ||
            !description ||
            !destination ||
            !duration ||
            !price ||
            !authorId
        ) {
            res.writeHead(400, { "Content-Type": "application/json" });
            res.end(JSON.stringify({ error: "Missing required fields" }));
            return;
        }

        const newPlan = {
            id: generateId(),
            title,
            description,
            destination,
            duration,
            price,
            authorId,
            itinerary,
            createdAt: new Date().toISOString(),
            ratings: [],
            purchases: 0,
        };

        travelPlans.push(newPlan);
        await saveTravelPlans();

        res.writeHead(201, { "Content-Type": "application/json" });
        res.end(JSON.stringify(newPlan));
        return;
    }

    // GET /api/travel-plans/:id - Get travel plan by ID
    if (
        req.method === "GET" &&
        pathname.match(/^\/api\/travel-plans\/[\w-]+$/)
    ) {
        const planId = pathname.split("/").pop();
        const plan = travelPlans.find((p) => p.id === planId);

        if (!plan) {
            res.writeHead(404, { "Content-Type": "application/json" });
            res.end(JSON.stringify({ error: "Travel plan not found" }));
            return;
        }

        res.writeHead(200, { "Content-Type": "application/json" });
        res.end(JSON.stringify(plan));
        return;
    }

    res.writeHead(404, { "Content-Type": "application/json" });
    res.end(JSON.stringify({ error: "Route not found" }));
}

module.exports = { handleTravelPlanRoutes };
