const express = require('express');  
const router = express.Router();  
const PriceInfoController = require('../controllers/priceInfoController');  

//router.post('/price-info', NewsController.create);  
router.get('/price-info', PriceInfoController.getAll);
//router.get('/news/:id', NewsController.getById);  
//router.put('/news/:id', NewsController.update);  
//router.delete('/news/:id', NewsController.delete);  
  
module.exports = router;  