const { DataTypes } = require("sequelize");  
const sequelize = require("../config/database");  
  
const Disease = sequelize.define("disease", {  
  disease_id: {  
    type: DataTypes.INTEGER,  
    allowNull: false,
    primaryKey: true,
    autoIncrement: true,
  },
  //Refer to locales
  locale_code: {
    type: DataTypes.STRING,
    allowNull: false
  },
  is_deleted: {
    type: DataTypes.BOOLEAN,
    defaultValue: false
  }
},{
  timestamps: false
});  
  
module.exports = Disease;  
