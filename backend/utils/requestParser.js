const crypto = require("crypto");

// Parse request body
function parseBody(req) {
    return new Promise((resolve, reject) => {
        let body = "";
        req.on("data", (chunk) => {
            body += chunk.toString();
        });
        req.on("end", () => {
            try {
                resolve(body ? JSON.parse(body) : {});
            } catch (error) {
                reject(error);
            }
        });
        req.on("error", (error) => {
            reject(error);
        });
    });
}

// Hash password
function hashPassword(password) {
    return crypto.createHash("sha256").update(password).digest("hex");
}

// Generate unique ID
function generateId() {
    return crypto.randomBytes(16).toString("hex");
}

module.exports = {
    parseBody,
    hashPassword,
    generateId,
};
