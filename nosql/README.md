# Designing a NoSQL shop database

A shop displays a catalogue, accepts orders and tracks deliveries. A payment or refund must be counted once even if a client retries. The capacity target is several thousand transactions per second. This design specifies how to test that target; no throughput claim is based on a deployment.

## Initial schema

Run `mongosh initial.mongosh.js` once against an empty database. Products and customers have independent lifecycles. Each order embeds purchased quantities, integer minor-unit prices, and the delivery address agreed at checkout. Editing a profile or changing a catalogue price must preserve the historical receipt. Use one currency per deployment (KES here). The caller supplies a stable order UUID as the idempotency key. A duplicate order ID requires comparing the original payload before acknowledging a retry.

| Access pattern | Index or consistency decision |
| --- | --- |
| Browse one category, display 40 products | Category, name and ID compound index |
| Search product words | Weighted by native text relevance; use a dedicated search service if typo tolerance becomes necessary |
| Show a customer's recent orders | Customer, creation time descending and ID tie-breaker |
| Move paid order to dispatched | Match order ID, prior state and version; zero matches signals stale state |

## Refactor and operation

Run `mongosh refactored.mongosh.js` against a configured sharded cluster. Load `queries.mongosh.js` inside mongosh to use the example functions. Deploy three voting data-bearing members per shard across independent zones and a three-member config replica set. Route through redundant mongos instances. Spread hashed order IDs and event IDs between shards. Keep the compact catalogue replicated for reading; cold historical data can be archived after reconciliation.

Record financial state transitions and sale events in one transaction with majority commit. Derive each immutable event ID from the payment provider event ID and order-line ID. Use negative deltas for refunds. A worker queues affected UTC days and serializes refreshes per day, including late refunds. The aggregate rebuilds each affected day and replaces totals. New dashboards query the summary; a visible refresh timestamp indicates lag. Order confirmation reads use the primary and majority concern; catalogue reads can use secondaries and tolerate stale prices until checkout. During a minority partition checkout waits or fails explicitly. Browsing can continue where a readable replica is reachable.

## Validation

On a test cluster, price a basket, change its catalogue price and check the original order. Race two dispatch requests against one version; expect one match. Replay a payment and refresh its UTC day twice; expect identical totals. Step down a primary during writes and reconcile retried IDs. Ramp a realistic mixed workload to the target while measuring p95 latency, majority-write errors, replica lag, shard imbalance and dashboard freshness. Compare those measurements with agreed service objectives before scaling.

## Reflection

The hardest design decision was choosing which facts should travel together. A customer's current address belongs to the profile, but a courier needs the address selected for a particular purchase. Copying a small snapshot into the order resolves that ambiguity. The same reasoning applies to unit prices. Looking up today's catalogue price while generating yesterday's receipt would change the customer's purchase history.

The analytics requirement changed the unit of work. Dispatching an order changes one document, whereas ranking products across a month would repeatedly read thousands of unrelated orders. Recording signed sale and refund events makes the underlying facts explicit. A daily summary gives the dashboard a smaller index to scan. Rebuilding a whole day costs more than incrementing a counter, but it gives retries a predictable result and allows late corrections without counting a payment twice.

Hashing order IDs avoids concentrating every new order on the shard that holds the newest timestamp. The cost is that browsing one customer's orders may contact multiple shards. If history queries dominate, a customer-keyed read model would be worth its storage and synchronization costs. Replication also has a limit: a disconnected minority cannot safely confirm competing order transitions. Accepting stale catalogue reads while requiring a majority for checkout protects customer commitments. These are expected trade-offs; proving the capacity target requires a representative load test and a failure drill.
