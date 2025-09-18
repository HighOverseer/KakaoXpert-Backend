const PriceInfoService = require("../services/priceInfoService");

class PriceInfoController{
    static async getAll(req, res){
        try{
            const data = await PriceInfoService.getAll();
            
            if(!data){
                return res.status(500).json({  
                    success: false,  
                    data: null,  
                    message: "Can't get Price Info Properly..",  
                });  
            }

            return res.status(200).json({  
                    success: true,  
                    data: data,  
                    message: "Getting Current Price Info Success",  
                });
        }catch(e){
            return res.status(400).json({  
                    success: false,  
                    data: null,  
                    message: e.message,  
            });  
        }
    }
}

module.exports = PriceInfoController;