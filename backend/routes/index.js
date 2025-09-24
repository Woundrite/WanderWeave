const { handleUserRoutes } = require("./userRoutes");
const { handleBlogRoutes } = require("./blogRoutes");
const { handleTravelPlanRoutes } = require("./travelPlanRoutes");
const { serveStaticFiles } = require("../utils/staticFileServer");

async function handleRoutes(req, res) {
    const url = new URL(req.url, `http://${req.headers.host}`);
    const pathname = url.pathname;

    // API Routes
    if (pathname.startsWith("/api")) {
        if (pathname.startsWith("/api/users")) {
            await handleUserRoutes(req, res);
        } else if (pathname.startsWith("/api/blogs")) {
            await handleBlogRoutes(req, res);
        } else if (pathname.startsWith("/api/travel-plans")) {
            await handleTravelPlanRoutes(req, res);
        } else {
            res.writeHead(404, { "Content-Type": "application/json" });
            res.end(JSON.stringify({ error: "Not Found" }));
        }
        return;
    }

    // Serve static files for frontend
    serveStaticFiles(req, res);
}

module.exports = { handleRoutes };
