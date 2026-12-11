# DOM performance results

2026-12-11T14:37:09.092Z · Chromium 141.0.7390.37 · linux x64 · Intel(R) Xeon(R) 6975P-C

Median of seven measured trials after one warm-up. Times in milliseconds. Heap delta in MiB is measured after forced garbage collection, for 1,000 rows.

| Framework | Rows | Render | Update 50 | Delete 50 | Heap delta |
|---|---:|---:|---:|---:|---:|
| React | 100 | 9.10 | 1.80 | 1.20 | — |
| Angular | 100 | 5.50 | 1.10 | 0.90 | — |
| Vue | 100 | 4.20 | 1.60 | 0.70 | — |
| Svelte | 100 | 3.50 | 0.80 | 0.40 | — |
| React | 500 | 21.20 | 8.70 | 2.20 | — |
| Angular | 500 | 22.60 | 1.40 | 1.40 | — |
| Vue | 500 | 17.20 | 2.30 | 1.70 | — |
| Svelte | 500 | 17.70 | 1.40 | 0.90 | — |
| React | 1000 | 40.00 | 13.00 | 6.80 | 2.54 |
| Angular | 1000 | 40.40 | 1.50 | 1.30 | 1.09 |
| Vue | 1000 | 35.30 | 3.80 | 2.80 | 1.03 |
| Svelte | 1000 | 37.40 | 1.40 | 1.10 | 0.63 |

## Reflection

Vue had the lowest median for rendering at 1,000 rows (35.30 ms). Svelte had the lowest median for updating at 1,000 rows (1.40 ms). Svelte had the lowest median for deleting at 1,000 rows (1.10 ms). The advantage applies to this browser, machine and workload. Small differences can change order on another run, especially when most of the cost is layout shared by every implementation.

A fair comparison required the four lists to produce the same row shape and keep stable identities. Without stable keys an implementation could remove a task by relabelling an existing row, which changes the work being measured. The timer begins at the state change and stops after observing the expected DOM and forcing layout. That includes data allocation and reconciliation. It leaves out network transfer, startup compilation and the next physical display refresh.

React reconciles component output, Vue tracks a reactive collection, Svelte compiles a keyed list update, and Angular checks its tracked rows during a change-detection pass. Those mechanisms suggest possible explanations for differences, but these end-to-end timings cannot isolate the time spent inside each mechanism. Creating many elements also exercises browser layout, while changing fifty labels leaves most nodes intact.

The memory column measures a change in retained JavaScript heap after garbage collection. It excludes native browser and graphics allocations, and a small change may be dominated by garbage-collection timing. A production decision would also require startup measurements, accessibility checks and repeated trials on the phones or laptops students actually use.
