const { createApp } = require("./app");
const { config } = require("./env");

const app = createApp();
app.listen(config.port, () => {
  console.log("[api] AiMantra API on http://localhost:" + config.port + "/api (storage=" + config.storage.driver + ", mail=" + (config.mail.enabled ? config.mail.transport : "off") + ")");
});
