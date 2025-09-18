const UserIotDevice = require("../models/userIotDevice");  
const IotDevice = require("../models/iotDevice");  
const SensorData = require("../models/sensorData");  
  
class UserIotDeviceService {  
  static async create(data, userId) {  
    const selectedIoTDevice = await IotDevice.findOne({
      where : {
        iot_device_id: data.iot_device_id,
        key: data.key
      }
    });

    if(!selectedIoTDevice){
      return null;
    }
    
  
      await UserIotDevice.create({
        user_id: userId,
        iot_device_id: selectedIoTDevice.iot_device_id
      });  
    
  
  
    return this.getAll(userId);

  }  
  
  static async getAll(userId) {  
     const userIotDevices =  await UserIotDevice.findAll({
      where: {
        user_id: userId,
      },
        include: [{
          model: IotDevice,
          as: 'iot_device',
          attributes: {
            exclude : ['is_deleted', "key"]
          },
          include: [{
            model: SensorData,
            as: "sensor_datas"
          }]
      }],
    });
  
    const now = new Date();
    const oneHourInMs = 60 * 60 * 1000;

    return userIotDevices.map(element => {
      {
          const iotDeviceId = element.iot_device.iot_device_id;
          const isDeviceActive = element.iot_device.sensor_datas.some(data => now - data.date < oneHourInMs);
      return {
        iot_device_id: iotDeviceId,
        is_active: isDeviceActive,
       } 
      }
    });
  }  
  
  static async getById(id) {  
    return await UserIotDevice.findOne({
      where: {
        user_iot_device_id: id,
        is_deleted: false
      }
    });  
  }  
  
  static async update(id, data) {  
    const userIotDevice = await UserIotDevice.findByPk(id);  
    if (!userIotDevice) return null;  
  
    Object.assign(userIotDevice, data);  
    await userIotDevice.save();  
  
    return userIotDevice;  
  }
  
  static async reset(userId, iotDeviceId) {  
   const userIotDevice =  await UserIotDevice.findOne({
      where: {
        user_id: userId,
        iot_device_id: iotDeviceId,
      },
        include: [{
          model: IotDevice,
          as: 'iot_device',
          attributes: {
            exclude : ['is_deleted', "key"]
          },
      }],
    });

    if(!userIotDevice){
      return false;
    }

    await SensorData.destroy({
      where: {
        iot_device_id: userIotDevice.iot_device.iot_device_id
      }
    });

    return true;
  }  
  
  static async delete(userId, iotDeviceId) {  
   const userIotDevice =  await UserIotDevice.findOne({
      where: {
        user_id: userId,
        iot_device_id: iotDeviceId,
      },
        include: [{
          model: IotDevice,
          as: 'iot_device',
          attributes: {
            exclude : ['is_deleted', "key"]
          },
      }],
    });

    if(!userIotDevice){
      return false;
    }

    userIotDevice.destroy();

    return true;
  }  
}  
  
module.exports = UserIotDeviceService;  
