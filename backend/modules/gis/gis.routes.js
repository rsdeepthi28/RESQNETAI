const router = require('express').Router();
const ctrl = require('./gis.controller');
const auth = require('../../middleware/auth');

router.get('/map-data',    auth, ctrl.getMapData);
router.get('/risk-zones',  auth, ctrl.getRiskZones);
router.get('/priority-list', auth, ctrl.getPriorityList);

module.exports = router;