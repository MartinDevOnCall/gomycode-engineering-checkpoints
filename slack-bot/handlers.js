"use strict";

function register(app, log = console.info) {
  app.command("/hello", async ({ack, respond}) => {
    await ack();
    await respond({response_type: "ephemeral", text: "Hello! Type hello in this channel to greet the group."});
  });
  app.event("message", async ({event, say}) => {
    if (event.subtype || event.bot_id || !event.user) return;
    log(JSON.stringify({event: "message", channel: event.channel, ts: event.ts}));
    if (/^\s*(hi|hello)[!.]?\s*$/i.test(event.text || "")) {
      await say({text: "Hello! Welcome to the practice channel.", thread_ts: event.thread_ts || event.ts});
    }
  });
}
module.exports = {register};
