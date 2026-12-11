// Run against mongos after initial.mongosh.js. Provision replica-set shards first.
const shop = db.getSiblingDB("checkpoint_shop");
sh.enableSharding(shop.getName());
shop.orders.createIndex({_id: "hashed"});
sh.shardCollection("checkpoint_shop.orders", {_id: "hashed"});
shop.createCollection("salesEvents", {validator: {$jsonSchema: {
  bsonType: "object", required: ["_id", "sku", "businessDay", "qtyDelta", "amountDeltaMinor"],
  properties: {sku: {bsonType: "string"}, businessDay: {bsonType: "date"},
    qtyDelta: {bsonType: "int"}, amountDeltaMinor: {bsonType: ["int","long","decimal"]}}
}}});
shop.salesEvents.createIndex({_id: "hashed"});
sh.shardCollection("checkpoint_shop.salesEvents", {_id: "hashed"});
shop.salesEvents.createIndex({businessDay: 1, sku: 1});
shop.createCollection("dailySkuSales");
shop.dailySkuSales.createIndex({sku: 1, day: 1}, {unique: true});
shop.dailySkuSales.createIndex({day: 1, revenueMinor: -1, sku: 1});
