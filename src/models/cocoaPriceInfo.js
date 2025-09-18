const { DataTypes } = require("sequelize");  
const sequelize = require("../config/database");  
const Disease = require("./disease");
  
const CocoaPriceInfo = sequelize.define("cocoa_price_info", {  
  cocoa_price_info_id: {  
    type: DataTypes.INTEGER,  
    allowNull: false,
    primaryKey: true,
    autoIncrement: true,
  },
  disease_id: {
    type: DataTypes.INTEGER,
    allowNull: false,
    references: {
      model: Disease,
      key: 'disease_id'
    }
  },
  damage_level: {
    type: DataTypes.FLOAT, 
    allowNull: false,
  },
  price_in_idr: {
    type: DataTypes.FLOAT, 
    allowNull: false,
  },
  date: {
    type: DataTypes.DATE,
    allowNull: false
  },
  is_deleted: {
    type: DataTypes.BOOLEAN,
    defaultValue: false
  }
},{
  timestamps: false
});  
  
module.exports = CocoaPriceInfo;  