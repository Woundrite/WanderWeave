const fs = require("fs").promises;
const path = require("path");
const { verifyToken } = require("../utils/auth");
const { parseBody } = require("../utils/requestParser");

const BLOGS_FILE = path.join(__dirname, "..", "data", "blogs.json");

// Initialize blogs file if it doesn't exist
async function initializeBlogsFile() {
    try {
        await fs.access(BLOGS_FILE);
    } catch {
        await fs.writeFile(BLOGS_FILE, "[]");
    }
}

initializeBlogsFile();

async function handleBlogRoutes(req, res) {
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
        // Get featured blogs (public)
        if (req.method === "GET" && pathSegments[2] === "featured") {
            console.log("Loading featured blogs from:", BLOGS_FILE);
            const blogs = JSON.parse(await fs.readFile(BLOGS_FILE, "utf8"));
            console.log("Loaded blogs:", blogs);

            // If no featured blogs exist, return the most recent blogs as featured
            let featuredBlogs = blogs
                .filter((blog) => blog.featured)
                .sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt));

            if (featuredBlogs.length === 0) {
                featuredBlogs = blogs
                    .sort(
                        (a, b) => new Date(b.createdAt) - new Date(a.createdAt)
                    )
                    .slice(0, 6);
            } else {
                featuredBlogs = featuredBlogs.slice(0, 6);
            }

            // Get author information for each blog
            const users = JSON.parse(
                await fs.readFile(
                    path.join(__dirname, "..", "data", "users.json"),
                    "utf8"
                )
            ).catch(() => []);

            const blogsWithAuthors = featuredBlogs.map((blog) => {
                const author = users.find((u) => u.id === blog.userId);
                return {
                    ...blog,
                    author: author ? author.username : "Anonymous",
                };
            });

            res.writeHead(200, { "Content-Type": "application/json" });
            res.end(JSON.stringify(blogsWithAuthors));
            return;
        }

        // Get all blogs (public)
        if (req.method === "GET" && pathSegments.length === 2) {
            const blogs = JSON.parse(await fs.readFile(BLOGS_FILE, "utf8"));
            res.writeHead(200, { "Content-Type": "application/json" });
            res.end(JSON.stringify(blogs));
            return;
        }

        // Get specific blog (public)
        if (
            req.method === "GET" &&
            pathSegments.length === 3 &&
            !pathSegments[3]
        ) {
            const blogs = JSON.parse(await fs.readFile(BLOGS_FILE, "utf8"));
            const blog = blogs.find((b) => b.id === pathSegments[2]);

            if (!blog) {
                res.writeHead(404, { "Content-Type": "application/json" });
                res.end(JSON.stringify({ message: "Blog not found" }));
                return;
            }

            // Get author info
            const users = JSON.parse(
                await fs.readFile(
                    path.join(__dirname, "..", "data", "users.json"),
                    "utf8"
                )
            );
            const author = users.find((u) => u.id === blog.userId);

            const blogWithAuthor = {
                ...blog,
                author: author ? author.username : "Unknown Author",
                date: blog.createdAt || new Date().toISOString(),
            };

            res.writeHead(200, { "Content-Type": "application/json" });
            res.end(JSON.stringify(blogWithAuthor));
            return;
        }

        // Get blog comments
        if (
            req.method === "GET" &&
            pathSegments.length === 4 &&
            pathSegments[3] === "comments"
        ) {
            const blogId = pathSegments[2];
            const comments = []; // In a real app, this would come from a comments database

            res.writeHead(200, { "Content-Type": "application/json" });
            res.end(JSON.stringify(comments));
            return;
        }

        // Add comment to blog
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

            const blogId = pathSegments[2];
            const body = await parseBody(req);

            // In a real app, save this to a comments database
            const newComment = {
                id: Date.now().toString(),
                blogId,
                userId: user.id,
                content: body.content,
                author: user.username,
                date: new Date().toISOString(),
            };

            res.writeHead(201, { "Content-Type": "application/json" });
            res.end(JSON.stringify(newComment));
            return;
        }

        // Get user's blogs (protected)
        if (req.method === "GET" && pathSegments[2] === "user") {
            const token = req.headers.authorization?.split(" ")[1];
            const user = verifyToken(token);

            if (!user) {
                res.writeHead(401, { "Content-Type": "application/json" });
                res.end(JSON.stringify({ message: "Unauthorized" }));
                return;
            }

            const blogs = JSON.parse(await fs.readFile(BLOGS_FILE, "utf8"));
            const userBlogs = blogs.filter((blog) => blog.userId === user.id);

            res.writeHead(200, { "Content-Type": "application/json" });
            res.end(JSON.stringify(userBlogs));
            return;
        }

        // Create blog (protected)
        if (req.method === "POST" && pathSegments.length === 2) {
            const token = req.headers.authorization?.split(" ")[1];
            const user = verifyToken(token);

            if (!user) {
                res.writeHead(401, { "Content-Type": "application/json" });
                res.end(JSON.stringify({ message: "Unauthorized" }));
                return;
            }

            const body = await parseBody(req);
            const blogs = JSON.parse(await fs.readFile(BLOGS_FILE, "utf8"));

            const newBlog = {
                id: Date.now().toString(),
                ...body,
                userId: user.id,
                featured: false,
                createdAt: new Date().toISOString(),
            };

            blogs.push(newBlog);
            await fs.writeFile(BLOGS_FILE, JSON.stringify(blogs, null, 2));

            res.writeHead(201, { "Content-Type": "application/json" });
            res.end(JSON.stringify(newBlog));
            return;
        }

        // Update blog (protected)
        if (req.method === "PUT" && pathSegments.length === 3) {
            const token = req.headers.authorization?.split(" ")[1];
            const user = verifyToken(token);

            if (!user) {
                res.writeHead(401, { "Content-Type": "application/json" });
                res.end(JSON.stringify({ message: "Unauthorized" }));
                return;
            }

            const blogs = JSON.parse(await fs.readFile(BLOGS_FILE, "utf8"));
            const blogIndex = blogs.findIndex((b) => b.id === pathSegments[2]);

            if (blogIndex === -1) {
                res.writeHead(404, { "Content-Type": "application/json" });
                res.end(JSON.stringify({ message: "Blog not found" }));
                return;
            }

            if (blogs[blogIndex].userId !== user.id) {
                res.writeHead(403, { "Content-Type": "application/json" });
                res.end(
                    JSON.stringify({
                        message: "Unauthorized to update this blog",
                    })
                );
                return;
            }

            const body = await parseBody(req);
            blogs[blogIndex] = {
                ...blogs[blogIndex],
                ...body,
                updatedAt: new Date().toISOString(),
            };

            await fs.writeFile(BLOGS_FILE, JSON.stringify(blogs, null, 2));

            res.writeHead(200, { "Content-Type": "application/json" });
            res.end(JSON.stringify(blogs[blogIndex]));
            return;
        }

        // Delete blog (protected)
        if (req.method === "DELETE" && pathSegments.length === 3) {
            const token = req.headers.authorization?.split(" ")[1];
            const user = verifyToken(token);

            if (!user) {
                res.writeHead(401, { "Content-Type": "application/json" });
                res.end(JSON.stringify({ message: "Unauthorized" }));
                return;
            }

            const blogs = JSON.parse(await fs.readFile(BLOGS_FILE, "utf8"));
            const blogIndex = blogs.findIndex((b) => b.id === pathSegments[2]);

            if (blogIndex === -1) {
                res.writeHead(404, { "Content-Type": "application/json" });
                res.end(JSON.stringify({ message: "Blog not found" }));
                return;
            }

            if (blogs[blogIndex].userId !== user.id) {
                res.writeHead(403, { "Content-Type": "application/json" });
                res.end(
                    JSON.stringify({
                        message: "Unauthorized to delete this blog",
                    })
                );
                return;
            }

            blogs.splice(blogIndex, 1);
            await fs.writeFile(BLOGS_FILE, JSON.stringify(blogs, null, 2));

            res.writeHead(204);
            res.end();
            return;
        }

        // Route not found
        res.writeHead(404, { "Content-Type": "application/json" });
        res.end(JSON.stringify({ message: "Route not found" }));
    } catch (error) {
        console.error("Blog route error:", error);
        res.writeHead(500, { "Content-Type": "application/json" });
        res.end(JSON.stringify({ message: "Internal server error" }));
    }
}

module.exports = handleBlogRoutes;
