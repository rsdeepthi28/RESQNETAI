const mongoose = require('mongoose');

const InventorySchema = new mongoose.Schema({
  shelter: { type: String, required: true },
  location: {
    lat: Number,
    lng: Number,
    address: String
  },
  items: [{
    category: {
      type: String,
      enum: ['Medical', 'Food', 'Water', 'Shelter', 'Clothing', 'Other'],
      required: true
    },
    name: { type: String, required: true },
    quantity: { type: Number, required: true, min: 0 },
    unit: { type: String, default: 'units' },
    lowStockThreshold: { type: Number, default: 10 }
  }],
  lastUpdatedBy: { type: mongoose.Schema.Types.ObjectId, ref: 'User' }
}, { timestamps: true });

module.exports = mongoose.model('Inventory', InventorySchema);