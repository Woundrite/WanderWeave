const { User, users, saveUsers } = require("../models/user");
const { hashPassword, generateId } = require("../utils/requestParser");

async function handleUserRoutes(req, res) {
    const url = new URL(req.url, `http://${req.headers.host}`);
    const pathname = url.pathname;

    // GET /api/users - List all users
    if (req.method === "GET" && pathname === "/api/users") {
        res.writeHead(200, { "Content-Type": "application/json" });
        res.end(
            JSON.stringify(
                users.map((u) => ({ ...u, passwordHash: undefined }))
            )
        );
        return;
    }

    // POST /api/users - Create new user
    if (req.method === "POST" && pathname === "/api/users") {
        const { username, email, password } = req.body;

        if (!username || !email || !password) {
            res.writeHead(400, { "Content-Type": "application/json" });
            res.end(JSON.stringify({ error: "Missing required fields" }));
            return;
        }

        // Check if user already exists
        if (users.some((u) => u.email === email)) {
            res.writeHead(409, { "Content-Type": "application/json" });
            res.end(JSON.stringify({ error: "User already exists" }));
            return;
        }

        const newUser = new User(
            generateId(),
            username,
            email,
            hashPassword(password)
        );

        users.push(newUser);
        await saveUsers();

        res.writeHead(201, { "Content-Type": "application/json" });
        res.end(JSON.stringify({ ...newUser, passwordHash: undefined }));
        return;
    }

    // GET /api/users/:id - Get user by ID
    if (req.method === "GET" && pathname.match(/^\/api\/users\/[\w-]+$/)) {
        const userId = pathname.split("/").pop();
        const user = users.find((u) => u.id === userId);

        if (!user) {
            res.writeHead(404, { "Content-Type": "application/json" });
            res.end(JSON.stringify({ error: "User not found" }));
            return;
        }

        res.writeHead(200, { "Content-Type": "application/json" });
        res.end(JSON.stringify({ ...user, passwordHash: undefined }));
        return;
    }

    res.writeHead(404, { "Content-Type": "application/json" });
    res.end(JSON.stringify({ error: "Route not found" }));
}

module.exports = { handleUserRoutes };
