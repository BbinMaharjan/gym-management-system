const path = require("node:path");
const fs = require("node:fs");

const serverFile = path.join(__dirname, "..", ".next", "standalone", "server.js");
if (!fs.existsSync(serverFile)) {
  console.error("Standalone build not found. Run `npm run build` first.");
  process.exit(1);
}

process.env.PORT = process.env.PORT || "3001";
process.env.HOSTNAME = process.env.HOSTNAME || "0.0.0.0";

require(serverFile);
