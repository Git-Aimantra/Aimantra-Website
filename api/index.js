/**
 * Vercel serverless entry: every /api/* request is rewritten here (see vercel.json)
 * and handled by the Express app in server/.
 */
const { createApp } = require("../server/src/app");

module.exports = createApp();
