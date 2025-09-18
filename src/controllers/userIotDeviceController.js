const UserIotDeviceService = require("../services/userIotDeviceService");  
const SensorDataService = require("../services/sensorDataService");  
  
class UserIotDeviceController {  
  static async create(req, res) {  
    try {  
      const iotDevice = await UserIotDeviceService.create(req.body, req.user.userId);  
      if (!iotDevice) {  
        return res.status(404).json({  
          success: false,  
          data: null,  
          message: "not found",  
        });  
      }  

      res.status(201).json({  
        success: true,  
        data: iotDevice,  
        message: "Device Added successfully",  
      });  
    } catch (error) {  
      if(error.name !== "SequelizeUniqueConstraintError"){
        return res.status(400).json({  
        success: false,  
        data: null,  
        message: error.message,  
        });  
      }

      return res.status(409).json({  
        success: false,  
        data: null,  
        message: error.message,  
        });  
      
    }  
  }  
  
  static async getAll(req, res) {  
    try {  
      const userIotDevices = await UserIotDeviceService.getAll(req.user.userId);  
      res.status(200).json({  
        success: true,  
        data: userIotDevices,  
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
      const userIotDevice = await UserIotDeviceService.getById(req.params.id);  
      if (!userIotDevice) {  
        return res.status(404).json({  
          success: false,  
          data: null,  
          message: "not found",  
        });  
      }  
      res.status(200).json({  
        success: true,  
        data: userIotDevice,  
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
      const userIotDevice = await UserIotDeviceService.update(req.params.id, req.body);  
      if (!userIotDevice) {  
        return res.status(404).json({  
          success: false,  
          data: null,  
          message: "not found",  
        });  
      }  
      res.status(200).json({  
        success: true,  
        data: userIotDevice,  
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

  static async reset(req, res) {  
    try {  
      const isReset = await UserIotDeviceService.reset(req.user.userId, req.params.id);  
      if (!isReset) {  
        return res.status(404).json({  
          success: false,  
          data: null,  
          message: "not found",  
        });  
      }  

      const sensorDataOverview = SensorDataService.getOverview(req.user.userId);
      res.status(200).json({  
        success: true,  
        data: sensorDataOverview,  
        message: "reset successfully",  
      });  
    } catch (error) {  
      res.status(500).json({  
        success: false,  
        data: null,  
        message: error.message,  
      });  
    }  
  }  
  
  static async delete(req, res) {  
    try {  
      const deleted = await UserIotDeviceService.delete(req.user.userId, req.params.id);  
      if (!deleted) {  
        return res.status(404).json({  
          success: false,  
          data: null,  
          message: "not found",  
        });  
      }  

      const userIotDevices = await UserIotDeviceService.getAll(req.user.userId);
      res.status(200).json({  
        success: true,  
        data: userIotDevices,  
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
  
module.exports = UserIotDeviceController;  
