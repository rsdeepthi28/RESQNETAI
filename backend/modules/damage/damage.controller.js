const axios = require('axios');
const BuildingDamage = require('../../models/BuildingDamage');

const AI_SERVICE_URL = process.env.AI_SERVICE_URL || 'http://localhost:5001';

exports.uploadAndAssess = async (req, res) => {
  try {
    const { lat, lng, comment } = req.body;
    const imageUrl = `/uploads/${req.file.filename}`;

    // Create initial record
    const record = await BuildingDamage.create({
      uploadedBy: req.user.id,
      imageUrl,
      coordinates: { lat: parseFloat(lat), lng: parseFloat(lng) },
      comment,
      status: 'Pending AI'
    });

    // Call AI microservice
    const aiResponse = await axios.post(`${AI_SERVICE_URL}/predict`, {
      image_path: req.file.path,
      record_id: record._id
    });

    const { damage_category, severity_score, heatmap_url, confidence } = aiResponse.data;

    record.aiResult = { damageCategory: damage_category, severityScore: severity_score, heatmapUrl: heatmap_url, confidence };
    record.status = 'Pending Validation';
    await record.save();

    res.status(201).json({ success: true, data: record });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
};

exports.getAllReports = async (req, res) => {
  try {
    const { status, minSeverity, maxSeverity } = req.query;
    const filter = {};
    if (status) filter.status = status;
    if (minSeverity || maxSeverity) {
      filter['aiResult.severityScore'] = {};
      if (minSeverity) filter['aiResult.severityScore'].$gte = Number(minSeverity);
      if (maxSeverity) filter['aiResult.severityScore'].$lte = Number(maxSeverity);
    }

    const reports = await BuildingDamage.find(filter)
      .populate('uploadedBy', 'name')
      .sort({ 'aiResult.severityScore': -1 });

    res.json({ success: true, count: reports.length, data: reports });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
};

exports.getReport = async (req, res) => {
  try {
    const report = await BuildingDamage.findById(req.params.id)
      .populate('uploadedBy', 'name phone')
      .populate('validatedBy', 'name');
    if (!report) return res.status(404).json({ error: 'Report not found' });
    res.json({ success: true, data: report });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
};

exports.validateReport = async (req, res) => {
  try {
    const { status, authorityNotes, overrideSeverity } = req.body;

    const update = {
      status,
      authorityNotes,
      validatedBy: req.user.id,
      validatedAt: new Date()
    };
    if (overrideSeverity !== undefined) {
      update['aiResult.severityScore'] = overrideSeverity;
    }

    const report = await BuildingDamage.findByIdAndUpdate(req.params.id, update, { new: true });
    res.json({ success: true, data: report });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
};