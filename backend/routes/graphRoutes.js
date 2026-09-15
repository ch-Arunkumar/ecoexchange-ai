const express = require('express');
const router = express.Router();
const graphController = require('../controllers/graphController');
const authenticate = require('../middleware/authenticate');

router.get('/network', authenticate, graphController.getFullNetwork);
router.get('/company/:id', authenticate, graphController.getCompanyGraph);
router.get('/material/:id', authenticate, graphController.getMaterialGraph);
router.get('/company/:id/relations', authenticate, graphController.getCompanyRelations);

module.exports = router;
