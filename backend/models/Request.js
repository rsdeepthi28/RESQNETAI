const mongoose = require('mongoose');

const RequestSchema = new mongoose.Schema({
  requestedBy: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  shelter: { type: String, required: true },
  deliveryLocation: {
    lat: Number,
    lng: Number,
    address: String
  },
  items: [{
    category: { type: String, enum: ['Medical', 'Food', 'Water', 'Shelter', 'Clothing', 'Other'] },
    name: String,
    quantityRequested: Number,
    quantityApproved: { type: Number, default: 0 }
  }],
  priority: {
    type: String,
    enum: ['Critical', 'High', 'Medium', 'Low'],
    default: 'Medium'
  },
  status: {
    type: String,
    enum: ['Pending', 'Approved', 'Partial', 'Rejected', 'In Transit', 'Delivered'],
    default: 'Pending'
  },
  approvedBy: { type: mongoose.Schema.Types.ObjectId, ref: 'User' },
  dispatchedAt: Date,
  deliveredAt: Date,
  notes: String,
  linkedBuildingId: { type: mongoose.Schema.Types.ObjectId, ref: 'BuildingDamage' }
}, { timestamps: true });

module.exports = mongoose.model('Request', RequestSchema);