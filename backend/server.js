const http = require("http");
const fs = require("fs").promises;
const path = require("path");
const { parseBody } = require("./utils/requestParser");
const handleAuthRoutes = require("./routes/auth");
const handleBlogRoutes = require("./routes/blogs");
const handlePlanRoutes = require("./routes/plans");

const PORT = process.env.PORT || 3000;

const server = http.createServer(async (req, res) => {
    console.log(`${req.method} ${req.url}`); // Log incoming requests

    // Set CORS headers for all responses
    res.setHeader("Access-Control-Allow-Origin", "*");
    res.setHeader(
        "Access-Control-Allow-Methods",
        "GET, POST, PUT, DELETE, OPTIONS"
    );
    res.setHeader(
        "Access-Control-Allow-Headers",
        "Content-Type, Authorization"
    );

    // Handle preflight requests
    if (req.method === "OPTIONS") {
        res.writeHead(204);
        res.end();
        return;
    }

    try {
        const url = new URL(req.url, `http://${req.headers.host}`);
        const pathSegments = url.pathname.split("/").filter(Boolean);

        // Handle API routes
        if (pathSegments[0] === "api") {
            switch (pathSegments[1]) {
                case "auth":
                    await handleAuthRoutes(req, res);
                    return;
                case "blogs":
                    await handleBlogRoutes(req, res);
                    return;
                case "plans":
                    await handlePlanRoutes(req, res);
                    return;
                default:
                    console.log("api route not found!");
                    res.writeHead(404, { "Content-Type": "application/json" });
                    res.end(JSON.stringify({ message: "API route not found" }));
                    return;
            }
        }

        // Serve static files
        let filePath = path.join(
            __dirname,
            "..",
            "frontend",
            url.pathname === "/" ? "index.html" : url.pathname
        );

        // includes a url with no extension, automatically add .html
        if (!path.extname(filePath)) {
            filePath += ".html";
        }
        console.log("Serving file:", filePath);

        try {
            const content = await fs.readFile(filePath);
            const ext = path.extname(filePath);
            const contentType =
                {
                    ".html": "text/html",
                    ".css": "text/css",
                    ".js": "text/javascript",
                    ".json": "application/json",
                    ".png": "image/png",
                    ".jpg": "image/jpeg",
                    ".gif": "image/gif",
                }[ext] || "text/plain";

            res.writeHead(200, { "Content-Type": contentType });
            res.end(content);
        } catch (error) {
            // If file not found, serve index.html for client-side routing
            if (error.code === "ENOENT") {
                const indexPath = path.join(
                    __dirname,
                    "..",
                    "frontend",
                    "index.html"
                );
                const content = await fs.readFile(indexPath);
                res.writeHead(200, { "Content-Type": "text/html" });
                res.end(content);
            } else {
                throw error;
            }
        }
    } catch (error) {
        console.error("Server error:", error);
        res.writeHead(500, { "Content-Type": "application/json" });
        res.end(JSON.stringify({ message: "Internal Server Error" }));
    }
});

server.listen(PORT, () => {
    console.log(`Server running on port ${PORT}`);
});
