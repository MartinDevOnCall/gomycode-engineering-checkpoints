const test = require("node:test");
const assert = require("node:assert/strict");
const {register} = require("./handlers");
function fixture() {
  const calls = [], handlers = {};
  const bind = (name, handler) => {handlers[name] = handler;};
  register({event: bind, command: bind}, msg => calls.push(JSON.parse(msg)));
  return {handlers, calls};
}
test("acknowledges the slash command before sending its private response", async () => {
  const {handlers, calls} = fixture();
  await handlers["/hello"]({ack: async () => calls.push("ack"), respond: async msg => calls.push(msg)});
  assert.equal(calls[0], "ack"); assert.equal(calls[1].response_type, "ephemeral");
});
test("greets in the existing thread and omits message bodies from logs", async () => {
  const {handlers, calls} = fixture();
  await handlers.message({event:{text:" Hello!",user:"U1",channel:"C1",ts:"2",thread_ts:"1"},say:async msg=>calls.push(msg)});
  assert.deepEqual(calls[0], {event:"message",channel:"C1",ts:"2"}); assert.equal(calls[1].thread_ts,"1");
});
test("avoids bot loops, edit events and replying to ordinary messages", async () => {
  const {handlers, calls} = fixture();
  for (const event of [{bot_id:"B1"}, {subtype:"message_changed"}, {text:"ordinary message"}]) {
    await handlers.message({event:{user:"U1",channel:"C1",ts:"1",...event},say:async()=>assert.fail()});
  }
  assert.equal(calls.length,1);
});
