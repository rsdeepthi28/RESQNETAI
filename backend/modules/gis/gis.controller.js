const BuildingDamage = require('../../models/BuildingDamage');

const getRiskColor = (score) => {
  if (score >= 70) return 'red';
  if (score >= 40) return 'yellow';
  return 'green';
};

exports.getMapData = async (req, res) => {
  try {
    const { minSeverity = 0, category, bounds } = req.query;

    const filter = {
      'aiResult.severityScore': { $gte: Number(minSeverity) },
      status: { $in: ['Pending Validation', 'Validated'] }
    };
    if (category) filter['aiResult.damageCategory'] = category;

    // Optional bounding box filter
    if (bounds) {
      const { swLat, swLng, neLat, neLng } = JSON.parse(bounds);
      filter['coordinates.lat'] = { $gte: Number(swLat), $lte: Number(neLat) };
      filter['coordinates.lng'] = { $gte: Number(swLng), $lte: Number(neLng) };
    }

    const buildings = await BuildingDamage.find(filter)
      .select('coordinates aiResult status createdAt comment')
      .lean();

    const mapMarkers = buildings.map(b => ({
      id: b._id,
      lat: b.coordinates.lat,
      lng: b.coordinates.lng,
      severity: b.aiResult?.severityScore || 0,
      category: b.aiResult?.damageCategory || 'Unknown',
      color: getRiskColor(b.aiResult?.severityScore || 0),
      status: b.status,
      reportedAt: b.createdAt
    }));

    res.json({ success: true, count: mapMarkers.length, data: mapMarkers });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
};

exports.getRiskZones = async (req, res) => {
  try {
    // Group buildings by severity tier
    const [red, yellow, green] = await Promise.all([
      BuildingDamage.countDocuments({ 'aiResult.severityScore': { $gte: 70 } }),
      BuildingDamage.countDocuments({ 'aiResult.severityScore': { $gte: 40, $lt: 70 } }),
      BuildingDamage.countDocuments({ 'aiResult.severityScore': { $lt: 40, $gt: 0 } })
    ]);

    res.json({
      success: true,
      data: {
        red: { count: red, label: 'High Risk (70–100)' },
        yellow: { count: yellow, label: 'Medium Risk (40–69)' },
        green: { count: green, label: 'Low Risk (0–39)' }
      }
    });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
};

exports.getPriorityList = async (req, res) => {
  try {
    const buildings = await BuildingDamage.find({ status: { $ne: 'Rejected' } })
      .select('coordinates aiResult status createdAt uploadedBy')
      .populate('uploadedBy', 'name')
      .sort({ 'aiResult.severityScore': -1 })
      .limit(50)
      .lean();

    const ranked = buildings.map((b, i) => ({
      rank: i + 1,
      id: b._id,
      location: b.coordinates,
      severity: b.aiResult?.severityScore,
      category: b.aiResult?.damageCategory,
      color: getRiskColor(b.aiResult?.severityScore || 0),
      status: b.status,
      reportedBy: b.uploadedBy?.name,
      reportedAt: b.createdAt
    }));

    res.json({ success: true, data: ranked });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
};