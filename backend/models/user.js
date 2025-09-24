const fs = require("fs").promises;
const path = require("path");

// In-memory database simulation
let users = [];

// Load users from file on startup
async function loadUsers() {
    try {
        const data = await fs.readFile(
            path.join(__dirname, "../data/users.json"),
            "utf8"
        );
        users = JSON.parse(data);
    } catch (error) {
        users = [];
    }
}

// Save users to file
async function saveUsers() {
    await fs.writeFile(
        path.join(__dirname, "../data/users.json"),
        JSON.stringify(users, null, 2)
    );
}

// Initialize users data
loadUsers().catch((err) => console.error("Error loading users:", err));

class User {
    constructor(id, username, email, passwordHash) {
        this.id = id;
        this.username = username;
        this.email = email;
        this.passwordHash = passwordHash;
        this.createdAt = new Date().toISOString();
        this.blogs = [];
        this.travelPlans = [];
    }
}

module.exports = {
    User,
    loadUsers,
    saveUsers,
    users,
};
