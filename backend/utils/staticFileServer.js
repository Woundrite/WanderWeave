const fs = require("fs");
const path = require("path");

const MIME_TYPES = {
    ".html": "text/html",
    ".css": "text/css",
    ".js": "application/javascript",
    ".json": "application/json",
    ".png": "image/png",
    ".jpg": "image/jpeg",
    ".jpeg": "image/jpeg",
    ".gif": "image/gif",
};

function serveStaticFiles(req, res) {
    let filePath = path.join(
        __dirname,
        "../../frontend",
        req.url === "/" ? "index.html" : req.url
    );
    console.log("Serving file:", filePath);
    const extname = path.extname(filePath);
    const contentType = MIME_TYPES[extname] || "text/plain";

    fs.readFile(filePath, (error, content) => {
        if (error) {
            if (error.code === "ENOENT") {
                res.writeHead(404);
                res.end("File not found");
            } else {
                res.writeHead(500);
                res.end("Server Error");
            }
        } else {
            res.writeHead(200, { "Content-Type": contentType });
            res.end(content, "utf-8");
        }
    });
}

module.exports = { serveStaticFiles };
