const { DataTypes } = require("sequelize");  
const sequelize = require("../config/database");  
const AnalysisHistory = require("./analysisHistory");
const Disease = require("./disease");
const VarietyInfo = require("./varietyInfo");
  
const DetectedCocoa = sequelize.define("detected_cocoa", {  
  id: {  
    type: DataTypes.INTEGER,  
    allowNull: false,
    primaryKey: true,
    autoIncrement: true,
  },
  session_id: {
    type: DataTypes.INTEGER,
    allowNull: false,
    references: {
      model: AnalysisHistory,
      key: 'session_id'
    }
  },
  cocoa_number: {
    type: DataTypes.INTEGER,
    allowNull: false,
  },
  disease_id: {
    type: DataTypes.INTEGER,
    allowNull: false,
    references: {
      model: Disease,
      key: 'disease_id'
    }
  },
  variety_info_id: {
    type: DataTypes.INTEGER,
    allowNull: false,
    references: {
      model: VarietyInfo,
      key: 'variety_info_id'
    }
  },
  damage_level: {
    type: DataTypes.FLOAT,
    allowNull: false
  },
  predicted_price: {
    type: DataTypes.FLOAT,
    allowNull: false
  },
  bb_confidence: {
    type: DataTypes.FLOAT, 
    allowNull: false,
  },
  bb_cls: {
    type: DataTypes.INTEGER, 
    allowNull: false,
  },
  bb_label: {
    type: DataTypes.STRING, 
    allowNull: false,
  },
  bb_width: {
    type: DataTypes.FLOAT, 
    allowNull: false,
  },
  bb_height: {
    type: DataTypes.FLOAT, 
    allowNull: false,
  },
  bb_center_x: {
    type: DataTypes.FLOAT, 
    allowNull: false,
  },
  bb_center_y: {
    type: DataTypes.FLOAT, 
    allowNull: false,
  },
  bb_coordinate_left: {
    type: DataTypes.FLOAT, 
    allowNull: false,
  },
  bb_coordinate_top: {
    type: DataTypes.FLOAT,
    allowNull: false,
  },
  bb_coordinate_right: {
    type: DataTypes.FLOAT,
    allowNull: false,
  },
  bb_coordinate_bottom: {
    type: DataTypes.FLOAT,
    allowNull: false,
  },
  is_deleted: {
    type: DataTypes.BOOLEAN,
    defaultValue: false
  }
},{
  timestamps: false
});  
  
module.exports = DetectedCocoa;  
