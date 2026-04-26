const router = require('express').Router();
const ctrl = require('./damage.controller');
const auth = require('../../middleware/auth');
const role = require('../../middleware/roleGuard');
const multer = require('multer');

const storage = multer.diskStorage({
  destination: 'uploads/',
  filename: (req, file, cb) => cb(null, `${Date.now()}-${file.originalname}`)
});
const upload = multer({ storage, limits: { fileSize: 10 * 1024 * 1024 } });

router.post('/upload',          auth, role('Citizen'), upload.single('image'), ctrl.uploadAndAssess);
router.get('/',                 auth, role('Authority'), ctrl.getAllReports);
router.get('/:id',              auth, ctrl.getReport);
router.patch('/:id/validate',   auth, role('Authority'), ctrl.validateReport);

module.exports = router;