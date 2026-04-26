const mongoose = require('mongoose');

const BuildingDamageSchema = new mongoose.Schema({
  uploadedBy: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  imageUrl: { type: String, required: true },
  coordinates: {
    lat: { type: Number, required: true },
    lng: { type: Number, required: true }
  },
  comment: String,
  aiResult: {
    damageCategory: {
      type: String,
      enum: ['No Damage', 'Minor', 'Moderate', 'Severe'],
      default: null
    },
    severityScore: { type: Number, min: 0, max: 100, default: null },
    heatmapUrl: { type: String, default: null },
    confidence: { type: Number, default: null }
  },
  status: {
    type: String,
    enum: ['Pending AI', 'Pending Validation', 'Validated', 'Rejected'],
    default: 'Pending AI'
  },
  validatedBy: { type: mongoose.Schema.Types.ObjectId, ref: 'User' },
  validatedAt: Date,
  authorityNotes: String
}, { timestamps: true });

// GeoJSON index for map queries
BuildingDamageSchema.index({ 'coordinates.lat': 1, 'coordinates.lng': 1 });

module.exports = mongoose.model('BuildingDamage', BuildingDamageSchema);