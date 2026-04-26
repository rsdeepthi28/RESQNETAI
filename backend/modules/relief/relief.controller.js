const Request   = require('../../models/Request');
const Inventory = require('../../models/Inventory');
const { computePriority } = require('../../utils/priorityEngine');

exports.createRequest = async (req, res) => {
  try {
    const { shelter, deliveryLocation, items, linkedBuildingId } = req.body;
    const priority = computePriority(items);

    const request = await Request.create({
      requestedBy: req.user.id,
      shelter,
      deliveryLocation,
      items,
      priority,
      linkedBuildingId
    });

    res.status(201).json({ success: true, data: request });
  } catch (err) {
    res.status(400).json({ error: err.message });
  }
};

exports.getAllRequests = async (req, res) => {
  try {
    const { status, priority } = req.query;
    const filter = {};
    if (status) filter.status = status;
    if (priority) filter.priority = priority;

    const requests = await Request.find(filter)
      .populate('requestedBy', 'name role')
      .populate('approvedBy', 'name')
      .sort({ priority: -1, createdAt: -1 });

    res.json({ success: true, count: requests.length, data: requests });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
};

exports.approveRequest = async (req, res) => {
  try {
    const request = await Request.findById(req.params.id);
    if (!request) return res.status(404).json({ error: 'Request not found' });

    const inventory = await Inventory.findOne({ shelter: request.shelter });
    if (!inventory) return res.status(404).json({ error: 'Inventory not found' });

    let isPartial = false;

    for (const reqItem of request.items) {
      const invItem = inventory.items.find(
        i => i.name === reqItem.name && i.category === reqItem.category
      );

      if (!invItem || invItem.quantity === 0) {
        reqItem.quantityApproved = 0;
        isPartial = true;
      } else if (invItem.quantity < reqItem.quantityRequested) {
        reqItem.quantityApproved = invItem.quantity;
        invItem.quantity = 0;
        isPartial = true;
      } else {
        reqItem.quantityApproved = reqItem.quantityRequested;
        invItem.quantity -= reqItem.quantityRequested;
      }
    }

    await inventory.save();
    request.status = isPartial ? 'Partial' : 'Approved';
    request.approvedBy = req.user.id;
    await request.save();

    res.json({ success: true, data: request, isPartial });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
};

exports.dispatchRequest = async (req, res) => {
  try {
    const request = await Request.findByIdAndUpdate(
      req.params.id,
      { status: 'In Transit', dispatchedAt: new Date(), notes: req.body.notes },
      { new: true }
    );
    res.json({ success: true, data: request });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
};

exports.markDelivered = async (req, res) => {
  try {
    const request = await Request.findByIdAndUpdate(
      req.params.id,
      { status: 'Delivered', deliveredAt: new Date() },
      { new: true }
    );
    res.json({ success: true, data: request });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
};

exports.getInventory = async (req, res) => {
  try {
    const inventory = await Inventory.find();
    // flag low stock items
    const result = inventory.map(shelter => ({
      ...shelter.toObject(),
      items: shelter.items.map(item => ({
        ...item.toObject(),
        isLowStock: item.quantity <= item.lowStockThreshold
      }))
    }));
    res.json({ success: true, data: result });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
};

exports.updateInventory = async (req, res) => {
  try {
    const updated = await Inventory.findByIdAndUpdate(
      req.params.id,
      { ...req.body, lastUpdatedBy: req.user.id },
      { new: true }
    );
    res.json({ success: true, data: updated });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
};