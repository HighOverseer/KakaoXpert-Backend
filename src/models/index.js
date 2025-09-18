const sequelize = require('../config/database');

const User = require('./user');
const Disease = require('./disease');
const VarietyInfo = require('./varietyInfo');
const AnalysisHistory = require('./analysisHistory');
const UserIotDevice = require('./userIotDevice');
const SensorData = require('./sensorData');
const SensorDataUnit = require('./sensorDataUnit');
const IotDevice = require('./iotDevice');
const ShopItem = require('./shopItem');
const DetectedCocoa = require('./detectedCocoa');
const CocoaPriceInfo = require('./cocoaPriceInfo');

// AnalysisHistory Relations
User.hasMany(AnalysisHistory, { foreignKey: 'user_id' });
AnalysisHistory.belongsTo(User, { foreignKey: 'user_id' });

AnalysisHistory.hasMany(DetectedCocoa, { foreignKey : 'session_id' , as : 'detected_cocoas'});
DetectedCocoa.belongsTo(AnalysisHistory, { foreignKey : 'session_id' });

Disease.hasMany(DetectedCocoa, { foreignKey: 'disease_id' });
DetectedCocoa.belongsTo(Disease, { foreignKey: 'disease_id' });

VarietyInfo.hasMany(DetectedCocoa, { foreignKey: 'variety_info_id' });
DetectedCocoa.belongsTo(VarietyInfo, { foreignKey: 'variety_info_id' });

IotDevice.hasMany(UserIotDevice, { foreignKey: "iot_device_id", as : "iot_devices"});
UserIotDevice.belongsTo(IotDevice, { foreignKey: "iot_device_id", as: "iot_device" } );

IotDevice.hasMany(SensorData, { foreignKey: "iot_device_id", as : "sensor_datas"});
SensorData.belongsTo(IotDevice, { foreignKey: "iot_device_id", as: "iot_device" } );



module.exports = {
    sequelize,
    User,
    Disease,
    VarietyInfo,
    AnalysisHistory,
    UserIotDevice,
    SensorData,
    SensorDataUnit,
    IotDevice,
    ShopItem,
    DetectedCocoa,
    CocoaPriceInfo
};
