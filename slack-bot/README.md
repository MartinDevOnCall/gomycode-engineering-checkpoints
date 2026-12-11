# Slack Events API greeter

A Node.js Bolt app uses Socket Mode to receive public channel events without exposing a public HTTP endpoint. The bot replies in a thread to a standalone greeting and handles /hello privately. Other ordinary messages produce a metadata-only log. Bot events and message edits are ignored.

1. In a test workspace, create a Slack app from manifest.json. Install it to that workspace. Under Basic Information generate an app-level token with connections:write.
2. Supply SLACK_APP_TOKEN and SLACK_BOT_TOKEN through your local environment. Keep both out of source control. Install dependencies with npm install in this folder; start with npm start.
3. Invite Coursework Greeter to a public practice channel. Type hello, then /hello. Check for one thread reply, one private response and a channel/timestamp log for the human message. Post an ordinary sentence and check that only a log appears.
4. Run npm test for the offline command, message and filtering checks. The automated checks use simulated Slack callbacks. Live workspace installation and delivery must be verified separately.
