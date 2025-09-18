const SensorDataService = require("../services/sensorDataService");  
  
class SensorDataController {  
  static async create(req, res) {  
    try {  
      const sensorData = await SensorDataService.create(req.body);  
      if(!sensorData){
        return res.status(404).json({  
          success: false,  
          data: null,  
          message: "No Device Found With Given Id And Key",  
        });
      }


      return res.status(201).json({  
        success: true,  
        data: sensorData,  
        message: "created successfully",  
      });  
    } catch (error) {  
      return res.status(400).json({  
        success: false,  
        data: null,  
        message: error.message,  
      });  
    }  
  }  
  
  static async getAll(req, res) {  
    try {  
      const sensorDatas = await SensorDataService.getAll(req.user.userId);  

      if(!sensorDatas){
        return res.status(200).json({  
        success: true,  
        data: {
          temperature_value : null,
          humidity_value: null,
          light_intensity_value: null
        },  
        message: "No Sensor Data Found..",  
      }); 
      }

      res.status(200).json({  
        success: true,  
        data: sensorDatas,  
        message: "retrieved successfully",  
      });  

    } catch (error) {  
      res.status(500).json({  
        success: false,  
        data: null,  
        message: error.message,  
      });  
    }  
  }  

  static async getOverview(req, res) {  
    try {  
      const sensorDatas = await SensorDataService.getOverview(req.user.userId);  

      if(!sensorDatas){
        return res.status(200).json({  
        success: true,  
        data: {
          temperature_value : null,
          humidity_value: null,
          light_intensity_value: null
        },  
        message: "No Sensor Data Found..",  
      }); 
      }

      res.status(200).json({  
        success: true,  
        data: sensorDatas,  
        message: "retrieved successfully",  
      });  
      
    } catch (error) {  
      res.status(500).json({  
        success: false,  
        data: null,  
        message: error.message,  
      });  
    }  
  }  
  
  static async getById(req, res) {  
    try {  
      const sensorData = await SensorDataService.getById(req.user.userId, req.params.id);  
      if (!sensorData) {  
        return res.status(404).json({  
          success: false,  
          data: null,  
          message: "not found",  
        });  
      }  
      res.status(200).json({  
        success: true,  
        data: sensorData,  
        message: "retrieved successfully",  
      });  
    } catch (error) {  
      res.status(500).json({  
        success: false,  
        data: null,  
        message: error.message,  
      });  
    }  
  }  
  
  static async update(req, res) {  
    try {  
      const sensorData = await SensorDataService.update(req.params.id, req.body);  
      if (!sensorData) {  
        return res.status(404).json({  
          success: false,  
          data: null,  
          message: "not found",  
        });  
      }  
      res.status(200).json({  
        success: true,  
        data: sensorData,  
        message: "updated successfully",  
      });  
    } catch (error) {  
      res.status(400).json({  
        success: false,  
        data: null,  
        message: error.message,  
      });  
    }  
  }  
  
  static async delete(req, res) {  
    try {  
      const deleted = await SensorDataService.delete(req.params.id);  
      if (!deleted) {  
        return res.status(404).json({  
          success: false,  
          data: null,  
          message: "not found",  
        });  
      }  
      res.status(200).json({  
        success: true,  
        data: null,  
        message: "deleted successfully",  
      });  
    } catch (error) {  
      res.status(500).json({  
        success: false,  
        data: null,  
        message: error.message,  
      });  
    }  
  }  
}  
  
module.exports = SensorDataController;  
