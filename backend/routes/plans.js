const fs = require("fs").promises;
const path = require("path");
const { verifyToken } = require("../utils/auth");
const { parseBody } = require("../utils/requestParser");

const PLANS_FILE = path.join(__dirname, "..", "data", "plans.json");

// Initialize plans file if it doesn't exist
async function initializePlansFile() {
    try {
        await fs.access(PLANS_FILE);
    } catch {
        await fs.writeFile(PLANS_FILE, "[]");
    }
}

initializePlansFile();

async function handlePlanRoutes(req, res) {
    // Set CORS headers
    res.setHeader("Access-Control-Allow-Origin", "*");
    res.setHeader(
        "Access-Control-Allow-Methods",
        "GET, POST, PUT, DELETE, OPTIONS"
    );
    res.setHeader(
        "Access-Control-Allow-Headers",
        "Content-Type, Authorization"
    );

    if (req.method === "OPTIONS") {
        res.writeHead(204);
        res.end();
        return;
    }

    const url = new URL(req.url, `http://${req.headers.host}`);
    const pathSegments = url.pathname.split("/").filter(Boolean);

    try {
        // Get all plans
        if (req.method === "GET" && pathSegments.length === 2) {
            const plans = JSON.parse(await fs.readFile(PLANS_FILE, "utf8"));
            res.writeHead(200, { "Content-Type": "application/json" });
            res.end(JSON.stringify(plans));
            return;
        }

        // Get specific plan
        if (
            req.method === "GET" &&
            pathSegments.length === 3 &&
            !pathSegments[3]
        ) {
            const plans = JSON.parse(await fs.readFile(PLANS_FILE, "utf8"));
            const plan = plans.find((p) => p.id === pathSegments[2]);

            if (!plan) {
                res.writeHead(404, { "Content-Type": "application/json" });
                res.end(JSON.stringify({ message: "Travel plan not found" }));
                return;
            }

            // Get author info
            const users = JSON.parse(
                await fs.readFile(
                    path.join(__dirname, "..", "data", "users.json"),
                    "utf8"
                )
            );
            const author = users.find((u) => u.id === plan.userId);

            const planWithAuthor = {
                ...plan,
                author: author ? author.username : "Unknown Author",
            };

            res.writeHead(200, { "Content-Type": "application/json" });
            res.end(JSON.stringify(planWithAuthor));
            return;
        }

        // Get plan comments
        if (
            req.method === "GET" &&
            pathSegments.length === 4 &&
            pathSegments[3] === "comments"
        ) {
            const planId = pathSegments[2];
            const comments = []; // In a real app, this would come from a comments database

            res.writeHead(200, { "Content-Type": "application/json" });
            res.end(JSON.stringify(comments));
            return;
        }

        // Add comment to plan
        if (
            req.method === "POST" &&
            pathSegments.length === 4 &&
            pathSegments[3] === "comments"
        ) {
            const token = req.headers.authorization?.split(" ")[1];
            const user = verifyToken(token);

            if (!user) {
                res.writeHead(401, { "Content-Type": "application/json" });
                res.end(JSON.stringify({ message: "Unauthorized" }));
                return;
            }

            const planId = pathSegments[2];
            const body = await parseBody(req);

            // In a real app, save this to a comments database
            const newComment = {
                id: Date.now().toString(),
                planId,
                userId: user.id,
                content: body.content,
                author: user.username,
                date: new Date().toISOString(),
            };

            res.writeHead(201, { "Content-Type": "application/json" });
            res.end(JSON.stringify(newComment));
            return;
        }

        // Get user's plans
        if (req.method === "GET" && pathSegments[2] === "user") {
            const token = req.headers.authorization?.split(" ")[1];
            console.log(req.headers);
            const user = verifyToken(token);

            if (!user) {
                res.writeHead(401, { "Content-Type": "application/json" });
                res.end(JSON.stringify({ message: "Unauthorized" }));
                return;
            }

            const plans = JSON.parse(await fs.readFile(PLANS_FILE, "utf8"));
            const userPlans = plans.filter((plan) => plan.userId === user.id);

            res.writeHead(200, { "Content-Type": "application/json" });
            res.end(JSON.stringify(userPlans));
            return;
        }

        // Create new plan (protected)
        if (req.method === "POST" && pathSegments.length === 2) {
            const token = req.headers.authorization?.split(" ")[1];
            console.log(token);
            const user = verifyToken(token);

            if (!user) {
                res.writeHead(401, { "Content-Type": "application/json" });
                res.end(JSON.stringify({ message: "Unauthorized" }));
                return;
            }

            const body = await parseBody(req);
            const plans = JSON.parse(await fs.readFile(PLANS_FILE, "utf8"));

            const newPlan = {
                id: Date.now().toString(),
                ...body,
                userId: user.id,
                createdAt: new Date().toISOString(),
            };

            plans.push(newPlan);
            await fs.writeFile(PLANS_FILE, JSON.stringify(plans, null, 2));

            res.writeHead(201, { "Content-Type": "application/json" });
            res.end(JSON.stringify(newPlan));
            return;
        }

        // Update plan (protected)
        if (req.method === "PUT" && pathSegments.length === 3) {
            const token = req.headers.authorization?.split(" ")[1];
            const user = verifyToken(token);

            if (!user) {
                res.writeHead(401, { "Content-Type": "application/json" });
                res.end(JSON.stringify({ message: "Unauthorized" }));
                return;
            }

            const plans = JSON.parse(await fs.readFile(PLANS_FILE, "utf8"));
            const planIndex = plans.findIndex((p) => p.id === pathSegments[2]);

            if (planIndex === -1) {
                res.writeHead(404, { "Content-Type": "application/json" });
                res.end(JSON.stringify({ message: "Plan not found" }));
                return;
            }

            if (plans[planIndex].userId !== user.id) {
                res.writeHead(403, { "Content-Type": "application/json" });
                res.end(
                    JSON.stringify({
                        message: "Unauthorized to update this plan",
                    })
                );
                return;
            }

            const body = await parseBody(req);
            plans[planIndex] = {
                ...plans[planIndex],
                ...body,
                updatedAt: new Date().toISOString(),
            };

            await fs.writeFile(PLANS_FILE, JSON.stringify(plans, null, 2));

            res.writeHead(200, { "Content-Type": "application/json" });
            res.end(JSON.stringify(plans[planIndex]));
            return;
        }

        // Delete plan (protected)
        if (req.method === "DELETE" && pathSegments.length === 3) {
            const token = req.headers.authorization?.split(" ")[1];
            const user = verifyToken(token);

            if (!user) {
                res.writeHead(401, { "Content-Type": "application/json" });
                res.end(JSON.stringify({ message: "Unauthorized" }));
                return;
            }

            const plans = JSON.parse(await fs.readFile(PLANS_FILE, "utf8"));
            const planIndex = plans.findIndex((p) => p.id === pathSegments[2]);

            if (planIndex === -1) {
                res.writeHead(404, { "Content-Type": "application/json" });
                res.end(JSON.stringify({ message: "Plan not found" }));
                return;
            }

            if (plans[planIndex].userId !== user.id) {
                res.writeHead(403, { "Content-Type": "application/json" });
                res.end(
                    JSON.stringify({
                        message: "Unauthorized to delete this plan",
                    })
                );
                return;
            }

            plans.splice(planIndex, 1);
            await fs.writeFile(PLANS_FILE, JSON.stringify(plans, null, 2));

            res.writeHead(204);
            res.end();
            return;
        }

        // Route not found
        res.writeHead(404, { "Content-Type": "application/json" });
        res.end(JSON.stringify({ message: "Route not found" }));
    } catch (error) {
        console.error("Plans route error:", error);
        res.writeHead(500, { "Content-Type": "application/json" });
        res.end(JSON.stringify({ message: "Internal server error" }));
    }
}

module.exports = handlePlanRoutes;
