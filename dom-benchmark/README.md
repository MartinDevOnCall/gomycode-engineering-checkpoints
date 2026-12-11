# DOM benchmark comparison

Four working to-do lists share a form and workload. Pick a framework, enter a task name and priority, then save, edit or delete a task. Each list uses stable task IDs. React uses state and reconciliation, Vue uses a shallow reactive array and keyed nodes, Angular uses a tracked ngFor and change detection, and Svelte compiles a keyed each block.

Use Node 22. Run npm install, npm run build, npx playwright install chromium, then npm run measure. For interactive use, run npx vite and open the local URL. The benchmark runs on a loopback server with production Vite bundles. Angular templates compile during bootstrap, before the measured operations. Each timed rendering starts from an empty mounted list. Framework bootstrap, downloads and paint-to-screen latency are outside the measurement.

The runner opens an independent browser page per framework and round, rotates execution order, exercises manual CRUD, and checks DOM state after every operation. See RESULTS.md and samples.json after a successful run. Smaller values are faster. Compare like-for-like sizes and operations; individual trials are retained so close rankings can be examined.
