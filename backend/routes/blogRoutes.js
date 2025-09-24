const fs = require("fs").promises;
const path = require("path");
const { generateId } = require("../utils/requestParser");

// In-memory database simulation
let blogs = [];

// Load blogs from file on startup
async function loadBlogs() {
    try {
        const data = await fs.readFile(
            path.join(__dirname, "../data/blogs.json"),
            "utf8"
        );
        blogs = JSON.parse(data);
    } catch (error) {
        blogs = [];
    }
}

// Save blogs to file
async function saveBlogs() {
    await fs.writeFile(
        path.join(__dirname, "../data/blogs.json"),
        JSON.stringify(blogs, null, 2)
    );
}

// Initialize blogs data
loadBlogs().catch((err) => console.error("Error loading blogs:", err));

async function handleBlogRoutes(req, res) {
    const url = new URL(req.url, `http://${req.headers.host}`);
    const pathname = url.pathname;

    // GET /api/blogs - List all blogs
    if (req.method === "GET" && pathname === "/api/blogs") {
        res.writeHead(200, { "Content-Type": "application/json" });
        res.end(JSON.stringify(blogs));
        return;
    }

    // POST /api/blogs - Create new blog
    if (req.method === "POST" && pathname === "/api/blogs") {
        const { title, content, authorId, tags = [] } = req.body;

        if (!title || !content || !authorId) {
            res.writeHead(400, { "Content-Type": "application/json" });
            res.end(JSON.stringify({ error: "Missing required fields" }));
            return;
        }

        const newBlog = {
            id: generateId(),
            title,
            content,
            authorId,
            tags,
            createdAt: new Date().toISOString(),
            likes: 0,
            comments: [],
        };

        blogs.push(newBlog);
        await saveBlogs();

        res.writeHead(201, { "Content-Type": "application/json" });
        res.end(JSON.stringify(newBlog));
        return;
    }

    // GET /api/blogs/:id - Get blog by ID
    if (req.method === "GET" && pathname.match(/^\/api\/blogs\/[\w-]+$/)) {
        const blogId = pathname.split("/").pop();
        const blog = blogs.find((b) => b.id === blogId);

        if (!blog) {
            res.writeHead(404, { "Content-Type": "application/json" });
            res.end(JSON.stringify({ error: "Blog not found" }));
            return;
        }

        res.writeHead(200, { "Content-Type": "application/json" });
        res.end(JSON.stringify(blog));
        return;
    }

    res.writeHead(404, { "Content-Type": "application/json" });
    res.end(JSON.stringify({ error: "Route not found" }));
}

module.exports = { handleBlogRoutes };
