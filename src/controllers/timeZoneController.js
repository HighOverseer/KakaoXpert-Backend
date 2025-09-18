const TimeZoneService = require("../services/timeZoneService");

class TimeZoneController{
    static async get(req, res){

        try{
            const clientIp = req.headers["x-forwarded-for"] || req.connection.remoteAddress;
            const time = await TimeZoneService.getTime(clientIp);
            
            
            if(!time){
                return res.status(500).json({  
                    success: false,  
                    data: null,  
                    message: "Can't get Time Properly..",  
                });  
            }

            return res.status(200).json({  
                    success: true,  
                    data: time,  
                    message: "Getting Current Time Success",  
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

module.exports = TimeZoneController;