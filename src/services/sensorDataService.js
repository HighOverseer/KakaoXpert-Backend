const SensorData = require("../models/sensorData");  
const UserIotDevice = require("../models/userIotDevice");  
const IotDevice = require("../models/iotDevice");  
const Sequelize = require('sequelize');
const { Op } = Sequelize;
  
class SensorDataService {  
  static async create(data) {
    const iotDevice = await IotDevice.findOne({
      where : {
        iot_device_id : data.iot_device_id,
        key : data.device_key,
        is_deleted : false
      }
    })  

    if(!iotDevice){
        return null;
    }

    return await SensorData.create(data);  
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
      }],
    });

  
    const userIoTDevicesIds = userIotDevices.map(element => 
      element.iot_device.iot_device_id
    );

    const now = new Date();
    const sevenDaysAgo = new Date();
    sevenDaysAgo.setDate(now.getDate() - 6); //

    const sensorDataLastSevenDays =  await SensorData.findAll({
      where: {
        iot_device_id: {
          [Op.in]: userIoTDevicesIds
        },
        date: {
          [Op.between]: [sevenDaysAgo, now]
        },
      },
      order : [["date", "ASC"]]
    });  

    if(sensorDataLastSevenDays.length < 1){
      return null 
    }

    return sensorDataLastSevenDays.map(element => {
      return {
        temperature_value: element.temperature_value,
        humidity_value: element.humidity_value,
        light_intensity_value : element.light_intensity_value,
        date: element.date
      }
    })
  }  

  static async getOverview(userId) {  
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
      }],
    });

  
    const userIoTDevicesIds = userIotDevices.map(element => 
      element.iot_device.iot_device_id
    );

    const now = new Date();
    const sevenDaysAgo = new Date();
    sevenDaysAgo.setDate(now.getDate() - 26); //

    const sensorDataLastSevenDays =  await SensorData.findAll({
      where: {
        iot_device_id: {
          [Op.in]: userIoTDevicesIds
        },
        date: {
          [Op.between]: [sevenDaysAgo, now]
        }
      },
    });  

    console.log(sensorDataLastSevenDays);

    if(sensorDataLastSevenDays.length < 1){
      return null 
    }

    const temperatureAverageValue = sensorDataLastSevenDays.map(element => 
      element.temperature_value
    ).reduce((accumulator, currentValue) => {
      return accumulator + currentValue;
      }, 0) / sensorDataLastSevenDays.length;

    const humidityAverageValue = sensorDataLastSevenDays.map(element => 
      element.humidity_value
    ).reduce((accumulator, currentValue) => {
      return accumulator + currentValue;
      }, 0) / sensorDataLastSevenDays.length
    ;

    const lightIntensityAverageValue = sensorDataLastSevenDays.map(element => 
      element.light_intensity_value
    ).reduce((accumulator, currentValue) => {
      return accumulator + currentValue;
      }, 0) / sensorDataLastSevenDays.length;

    return {
      temperature_value : temperatureAverageValue,
      humidity_value : humidityAverageValue,
      light_intensity_value : lightIntensityAverageValue
    }
  }  

static async getAveragesForEachPreviousDay(userId) {
  const userIotDevices = await UserIotDevice.findAll({
    where: { user_id: userId },
    include: [{
      model: IotDevice,
      as: 'iot_device',
      attributes: { exclude: ['is_deleted', 'key'] },
    }],
  });

  const userIoTDevicesIds = userIotDevices.map(el => el.iot_device.iot_device_id);

  const now = new Date();
  const elevenDaysAgo = new Date();
  elevenDaysAgo.setDate(now.getDate() - 26);

  const sensorDataLastDays = await SensorData.findAll({
    where: {
      iot_device_id: { [Op.in]: userIoTDevicesIds },
      date: {
        [Op.between]: [elevenDaysAgo, now]
      }
    },
    attributes: [
      [Sequelize.fn('DATE', Sequelize.col('date')), 'day'],
      [Sequelize.fn('AVG', Sequelize.col('temperature_value')), 'temperature_avg'],
      [Sequelize.fn('AVG', Sequelize.col('humidity_value')), 'humidity_avg'],
      [Sequelize.fn('AVG', Sequelize.col('light_intensity_value')), 'light_intensity_avg']
    ],
    group: [Sequelize.fn('DATE', Sequelize.col('date'))],
    order: [[Sequelize.fn('DATE', Sequelize.col('date')), 'ASC']]
  });

  if (sensorDataLastDays.length < 1) {
    return null;
  }

  // Initialize arrays for each value
  const temperatureAverages = [];
  const humidityAverages = [];
  const lightIntensityAverages = [];

  sensorDataLastDays.forEach(row => {
    temperatureAverages.push(parseFloat(row.get('temperature_avg')));
    humidityAverages.push(parseFloat(row.get('humidity_avg')));
    lightIntensityAverages.push(parseFloat(row.get('light_intensity_avg')));
  });

  return {
    temperature: temperatureAverages,
    humidity: humidityAverages,
    light_intensity: lightIntensityAverages
  };
}

  
  static async getById(userId, iotDeviceId) {  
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
      return null;
    }

    const now = new Date();
    const sevenDaysAgo = new Date();
    sevenDaysAgo.setDate(now.getDate() - 6); //

    const sensorDataLastSevenDays =  await SensorData.findAll({
      where: {
        iot_device_id: userIotDevice.iot_device.iot_device_id,
        date: {
          [Op.between]: [sevenDaysAgo, now]
        },
      },
      order : [["date", "ASC"]]
    });  

    if(sensorDataLastSevenDays.length < 1){
      return null 
    }

    return sensorDataLastSevenDays.map(element => {
      return {
        temperature_value: element.temperature_value,
        humidity_value: element.humidity_value,
        light_intensity_value : element.light_intensity_value,
        date: element.date
      }
    })
  }  
  
  static async update(id, data) {  
    const sensorData = await SensorData.findByPk(id);  
    if (!sensorData) return null;  
  
    Object.assign(sensorData, data);  
    await sensorData.save();  
  
    return sensorData;  
  }  
  
  static async delete(id) {  
    const sensorData = await SensorData.findByPk(id);  
    if (!sensorData) return null;  
    await sensorData.update({ is_deleted: true });  
    return true;  
  }  
}  
  
module.exports = SensorDataService;  
