/**
 * Development only (Create React App loads this automatically on npm start):
 * forwards /api to the Django API (manage.py runserver) so the site and admin
 * panel use the same paths locally as on Vercel. Change with API_PROXY_TARGET.
 */
const { createProxyMiddleware } = require("http-proxy-middleware");

module.exports = function setupProxy(app) {
  app.use(
    "/api",
    createProxyMiddleware({
      target: process.env.API_PROXY_TARGET || "http://localhost:8000",
      changeOrigin: false,
      logLevel: "warn",
    })
  );
};
