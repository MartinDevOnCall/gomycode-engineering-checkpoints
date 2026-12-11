// Run on a new MongoDB database with mongosh initial.mongosh.js.
const shop = db.getSiblingDB("checkpoint_shop");
function collection(name, required, properties) {
  shop.createCollection(name, {validator: {$jsonSchema: {
    bsonType: "object", required, properties
  }}});
}
collection("users", ["_id", "name"], {name: {bsonType: "string"}});
collection("products", ["_id", "name", "category", "priceMinor"], {
  name: {bsonType: "string"}, category: {bsonType: "string"},
  priceMinor: {bsonType: "int", minimum: 0}
});
collection("orders", ["_id", "customerId", "customerSnapshot", "lines", "createdAt", "status", "version"], {
  customerSnapshot: {bsonType: "object", required: ["name", "deliveryAddress"]},
  lines: {bsonType: "array", minItems: 1, maxItems: 100, items: {
    bsonType: "object", required: ["sku", "qty", "unitPriceMinor"],
    properties: {sku: {bsonType: "string"}, qty: {bsonType: "int", minimum: 1},
      unitPriceMinor: {bsonType: "int", minimum: 0}}
  }},
  status: {enum: ["placed", "paid", "dispatched", "delivered", "cancelled"]},
  version: {bsonType: "int", minimum: 1}, createdAt: {bsonType: "date"}
});
shop.products.createIndex({category: 1, name: 1, _id: 1});
shop.products.createIndex({name: "text", description: "text"});
shop.orders.createIndex({customerId: 1, createdAt: -1, _id: 1});
