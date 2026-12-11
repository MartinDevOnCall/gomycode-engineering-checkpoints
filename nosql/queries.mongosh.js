const shop = db.getSiblingDB("checkpoint_shop");
function browse(category) {
  return shop.products.find({category}).sort({name: 1, _id: 1}).limit(40);
}
function search(words) {
  return shop.products.find({$text: {$search: words}}, {score: {$meta: "textScore"}})
    .sort({score: {$meta: "textScore"}}).limit(30);
}
function customerHistory(customerId) {
  return shop.orders.find({customerId}).sort({createdAt: -1, _id: 1}).limit(20);
}
function dispatch(orderId, expectedVersion) {
  return shop.orders.updateOne({_id: orderId, status: "paid", version: expectedVersion},
    {$set: {status: "dispatched"}, $inc: {version: NumberInt(1)}},
    {writeConcern: {w: "majority"}});
}
// All dates are midnight UTC. Recompute the complete affected day, so retries
// replace an existing total instead of incrementing it twice.
function refreshDay(day) {
  return shop.salesEvents.aggregate([
    {$match: {businessDay: day}},
    {$group: {_id: "$sku", units: {$sum: "$qtyDelta"}, revenueMinor: {$sum: "$amountDeltaMinor"}}},
    {$project: {_id: 0, sku: "$_id", day: {$literal: day}, units: 1, revenueMinor: 1}},
    {$merge: {into: "dailySkuSales", on: ["sku", "day"], whenMatched: "merge", whenNotMatched: "insert"}}
  ]).toArray();
}
function topSellers(day) {
  return shop.dailySkuSales.find({day}).sort({revenueMinor: -1, sku: 1}).limit(10);
}
