// MongoDB initialization script
db = db.getSiblingDB('mgnrega');

// Create collections with proper indexes
db.createCollection('metrics');

// Create indexes for better performance
db.metrics.createIndex({ "stateCode": 1, "districtCode": 1, "year": 1, "month": 1 }, { unique: true });
db.metrics.createIndex({ "stateName": 1, "districtName": 1 });
db.metrics.createIndex({ "year": 1, "month": 1 });
db.metrics.createIndex({ "districtCode": 1 });
db.metrics.createIndex({ "stateCode": 1 });
db.metrics.createIndex({ "createdAt": 1 });

// Create a user for the application
db.createUser({
  user: "mgnrega_user",
  pwd: "mgnrega_password",
  roles: [
    {
      role: "readWrite",
      db: "mgnrega"
    }
  ]
});

print("MongoDB initialization completed successfully!");




