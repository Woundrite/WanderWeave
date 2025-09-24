const crypto = require("crypto");

const SECRET_KEY = "your-secret-key-here"; // In production, use environment variables

function generateToken(payload) {
    // Create header
    const header = {
        alg: "HS256",
        typ: "JWT",
    };

    // Create payload with expiration
    const tokenPayload = {
        ...payload,
        exp: Math.floor(Date.now() / 1000) + 60 * 60 * 24, // 24 hours
    };

    // Base64 encode header and payload
    const encodedHeader = Buffer.from(JSON.stringify(header)).toString(
        "base64url"
    );
    const encodedPayload = Buffer.from(JSON.stringify(tokenPayload)).toString(
        "base64url"
    );

    // Create signature
    const signature = crypto
        .createHmac("sha256", SECRET_KEY)
        .update(`${encodedHeader}.${encodedPayload}`)
        .digest("base64url");

    // Return complete JWT
    return `${encodedHeader}.${encodedPayload}.${signature}`;
}

function verifyToken(token) {
    try {
        if (!token) return null;

        // Split token into parts
        const [encodedHeader, encodedPayload, signature] = token.split(".");

        // Verify signature
        const expectedSignature = crypto
            .createHmac("sha256", SECRET_KEY)
            .update(`${encodedHeader}.${encodedPayload}`)
            .digest("base64url");

        if (signature !== expectedSignature) {
            return null;
        }

        // Decode payload
        const payload = JSON.parse(
            Buffer.from(encodedPayload, "base64url").toString()
        );

        // Check expiration
        if (payload.exp && payload.exp < Math.floor(Date.now() / 1000)) {
            return null;
        }

        return payload;
    } catch (error) {
        console.error("Token verification error:", error);
        return null;
    }
}

module.exports = {
    generateToken,
    verifyToken,
};
