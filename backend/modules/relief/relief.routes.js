const router = require('express').Router();
const ctrl = require('./relief.controller');
const auth = require('../../middleware/auth');
const role = require('../../middleware/roleGuard');

router.post('/request',          auth, role('FieldTeam'), ctrl.createRequest);
router.get('/requests',          auth, role('Authority'), ctrl.getAllRequests);
router.patch('/request/:id/approve', auth, role('Authority'), ctrl.approveRequest);
router.patch('/request/:id/dispatch', auth, role('Authority'), ctrl.dispatchRequest);
router.patch('/request/:id/deliver',  auth, role('FieldTeam'), ctrl.markDelivered);
router.get('/inventory',         auth, ctrl.getInventory);
router.patch('/inventory/:id',   auth, role('Authority'), ctrl.updateInventory);

module.exports = router;