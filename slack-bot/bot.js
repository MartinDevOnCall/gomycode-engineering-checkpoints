"use strict";
const {App} = require("@slack/bolt");
const {register} = require("./handlers");
async function start() {
  const app = new App({
    token: process.env.SLACK_BOT_TOKEN,
    appToken: process.env.SLACK_APP_TOKEN,
    socketMode: true
  });
  register(app);
  await app.start();
  console.info("Checkpoint bot is connected via Socket Mode.");
}
start().catch(() => {console.error("Slack startup failed. Check installation, tokens and connectivity."); process.exitCode = 1;});
