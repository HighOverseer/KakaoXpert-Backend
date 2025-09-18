const { DataTypes } = require("sequelize");  
const sequelize = require("../config/database");  
const User = require("./user");
  
const AnalysisHistory = sequelize.define("analysis_history", {  
  session_id: {  
    type: DataTypes.INTEGER,  
    allowNull: false,
    primaryKey: true,
    autoIncrement: true,
  }, 
  user_id: {
    type: DataTypes.INTEGER,
    allowNull: false,
    references: {
      model: User,
      key: 'user_id'
    }
  },
  date: {
    type: DataTypes.DATE,
    allowNull: true
  },
  session_name: {
    type: DataTypes.STRING,
    allowNull: false
  },
  session_image: {
    type: DataTypes.STRING,
    allowNull: false
  },
  solution_en: {
    type: DataTypes.STRING,
    allowNull: true
  },
  prevention_en: {
    type: DataTypes.STRING,
    allowNull: true
  },
  solution_id: {
    type: DataTypes.STRING,
    allowNull: true
  },
  prevention_id: {
    type: DataTypes.STRING,
    allowNull: true
  },
  total_predicted_price:{
    type: DataTypes.FLOAT,
    allowNull: false
  },
  is_solutions_from_llm: {
    type: DataTypes.BOOLEAN,
    defaultValue: false
  },
  is_deleted: {
    type: DataTypes.BOOLEAN,
    defaultValue: false
  }
},{
  timestamps: false
});  
  
module.exports = AnalysisHistory;  
