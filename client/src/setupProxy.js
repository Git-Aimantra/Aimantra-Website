/**
 * Development only (Create React App loads this automatically on npm start):
 * forwards /api to the Express API so the site and the admin panel use the
 * same paths locally as on Vercel. Change the target with API_PROXY_TARGET.
 */
const { createProxyMiddleware } = require("http-proxy-middleware");

module.exports = function setupProxy(app) {
  app.use(
    "/api",
    createProxyMiddleware({
      target: process.env.API_PROXY_TARGET || "http://localhost:4000",
      changeOrigin: false,
      logLevel: "warn",
    })
  );
};
