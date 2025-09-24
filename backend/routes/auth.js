const fs = require("fs").promises;
const path = require("path");
const crypto = require("crypto");
const { generateToken } = require("../utils/auth");
const { parseBody } = require("../utils/requestParser");

const USERS_FILE = path.join(__dirname, "..", "data", "users.json");

// Initialize users file if it doesn't exist
async function initializeUsersFile() {
    try {
        await fs.access(USERS_FILE);
    } catch {
        await fs.writeFile(USERS_FILE, "[]");
    }
}

initializeUsersFile();

// Hash password using SHA-256
function hashPassword(password) {
    return crypto.createHash("sha256").update(password).digest("hex");
}

async function handleAuthRoutes(req, res) {
    const url = new URL(req.url, `http://${req.headers.host}`);
    const pathSegments = url.pathname.split("/").filter(Boolean);

    // Set CORS headers
    res.setHeader("Access-Control-Allow-Origin", "*");
    res.setHeader("Access-Control-Allow-Methods", "GET, POST, OPTIONS");
    res.setHeader(
        "Access-Control-Allow-Headers",
        "Content-Type, Authorization"
    );

    if (req.method === "OPTIONS") {
        res.writeHead(204);
        res.end();
        return;
    }

    try {
        // Handle signup
        if (req.method === "POST" && pathSegments[2] === "signup") {
            const body = await parseBody(req);
            const { username, email, password } = body;

            if (!username || !email || !password) {
                res.writeHead(400, { "Content-Type": "application/json" });
                res.end(JSON.stringify({ message: "All fields are required" }));
                return;
            }

            const users = JSON.parse(await fs.readFile(USERS_FILE, "utf8"));

            // Check if user already exists
            if (users.some((user) => user.email === email)) {
                res.writeHead(400, { "Content-Type": "application/json" });
                res.end(
                    JSON.stringify({ message: "Email already registered" })
                );
                return;
            }

            const newUser = {
                id: Date.now().toString(),
                username,
                email,
                password: hashPassword(password),
                createdAt: new Date().toISOString(),
            };

            users.push(newUser);
            await fs.writeFile(USERS_FILE, JSON.stringify(users, null, 2));

            const token = generateToken({
                id: newUser.id,
                email: newUser.email,
            });
            const { password: _, ...userWithoutPassword } = newUser;

            res.writeHead(201, { "Content-Type": "application/json" });
            res.end(JSON.stringify({ token, user: userWithoutPassword }));
            return;
        }

        // Handle login
        if (req.method === "POST" && pathSegments[2] === "login") {
            const body = await parseBody(req);
            const { email, password } = body;

            if (!email || !password) {
                res.writeHead(400, { "Content-Type": "application/json" });
                res.end(
                    JSON.stringify({
                        message: "Email and password are required",
                    })
                );
                return;
            }

            const users = JSON.parse(await fs.readFile(USERS_FILE, "utf8"));
            const user = users.find(
                (u) =>
                    u.email === email && u.password === hashPassword(password)
            );

            if (!user) {
                res.writeHead(401, { "Content-Type": "application/json" });
                res.end(
                    JSON.stringify({ message: "Invalid email or password" })
                );
                return;
            }

            const token = generateToken({ id: user.id, email: user.email });
            const { password: _, ...userWithoutPassword } = user;

            res.writeHead(200, { "Content-Type": "application/json" });
            res.end(JSON.stringify({ token, user: userWithoutPassword }));
            return;
        }

        // Route not found
        res.writeHead(404, { "Content-Type": "application/json" });
        res.end(JSON.stringify({ message: "Route not found" }));
    } catch (error) {
        console.error(error);
        res.writeHead(500, { "Content-Type": "application/json" });
        res.end(JSON.stringify({ message: "Internal server error" }));
    }
}

module.exports = handleAuthRoutes;
