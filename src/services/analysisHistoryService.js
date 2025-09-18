const { launch } = require("puppeteer");
const sequelize = require("../config/database");
const AnalysisHistory = require("../models/analysisHistory");  
const DetectedCocoa = require("../models/detectedCocoa");
const SensorDataService = require("../services/sensorDataService");
const i18n = require('i18n');
const path = require("path");
const fs = require('fs');
const axios = require("axios");
const Groq = require('groq-sdk');

const parseCsvToArray = (str) => {
  if (!str) return [];
  return str.split(',').map(item => item.trim());
};

const MAX_ANALYSIS_HISTORY_EACH_USER = 100;

class AnalysisHistoryService {  
  static async create(data, userId) {  

    checkIfUserAnalysisHistoryHasExceededLimit(userId);
    console.log(data.predicted_price);

    try{
      const diseaseIds = parseCsvToArray(data.detected_diseases_ids).map(Number);
      const varietyIds = parseCsvToArray(data.variety_ids).map(Number);
      const cocoaNumbers = parseCsvToArray(data.cocoa_numbers).map(Number);
      const damagePercentages = parseCsvToArray(data.damage_percentage).map(Number);
      const predictedPrices = parseCsvToArray(data.predicted_price).map(Number);
      const bbCoordinatesLeft = parseCsvToArray(data.bb_coordinates_left).map(Number);
      const bbCoordinatesTop = parseCsvToArray(data.bb_coordinates_top).map(Number);
      const bbCoordinatesRight = parseCsvToArray(data.bb_coordinates_right).map(Number);
      const bbCoordinatesBottom= parseCsvToArray(data.bb_coordinates_bottom).map(Number);
      const bbWidths = parseCsvToArray(data.bb_widths).map(Number);
      const bbHeights = parseCsvToArray(data.bb_heights).map(Number);
      const bbCentersX = parseCsvToArray(data.bb_centers_x).map(Number);
      const bbCentersY = parseCsvToArray(data.bb_centers_y).map(Number);
      const bbConfidences = parseCsvToArray(data.bb_confidences).map(Number);
      const bbCls = parseCsvToArray(data.bb_cls).map(Number);
      const bbLabels = parseCsvToArray(data.bb_labels).map(String);

      console.log(predictedPrices);

      if (diseaseIds.length !== varietyIds.length || diseaseIds.length !== damagePercentages.length || diseaseIds.length !== cocoaNumbers.length) {
        return null;
      }

      const transaction = await sequelize.transaction();

      try{
          const latestUserSensorDataOverview = await SensorDataService.getAveragesForEachPreviousDay(userId);
          let solutionAndPreventions;

          let isSolutionAndPreventionsFromLLm = true;
          //solutionAndPreventions = await getSolutionAndPreventionsFromLLM(diseaseIds, latestUserSensorDataOverview);
          solutionAndPreventions = await getSolutionAndPreventionsFromLLMGroqVersion(diseaseIds, latestUserSensorDataOverview);
          
          if(!solutionAndPreventions){
            isSolutionAndPreventionsFromLLm = false;
            solutionAndPreventions = await getDefaultSolutionResIdOfInfectedDiseases(diseaseIds);
          }

          let totalPredictedPrice = 0;
          predictedPrices.map(element => totalPredictedPrice += element);
    
          const savedAnalysis = await AnalysisHistory.create({
          user_id: userId,
          date: new Date(),
          session_name: data.session_name,
          session_image: data.session_image,
          total_predicted_price: totalPredictedPrice,
          solution_en: solutionAndPreventions.solution_en,
          prevention_en: solutionAndPreventions.prevention_en,
          solution_id: solutionAndPreventions.solution_id,
          prevention_id: solutionAndPreventions.prevention_id,
          is_solutions_from_llm: isSolutionAndPreventionsFromLLm
        }, { transaction : transaction });
      
        const savedDetectedCocoas = [];
        for (let i = 0; i < diseaseIds.length; i++) {
          console.log(predictedPrices[i]);
          const newDetectedCocoa = await DetectedCocoa.create({
            session_id: savedAnalysis.session_id,
            disease_id: diseaseIds[i],
            variety_info_id: varietyIds[i],
            cocoa_number: cocoaNumbers[i],
            damage_level: damagePercentages[i],
            predicted_price: predictedPrices[i],
            bb_coordinate_left: bbCoordinatesLeft[i],
            bb_coordinate_top: bbCoordinatesTop[i],
            bb_coordinate_right: bbCoordinatesRight[i],
            bb_coordinate_bottom: bbCoordinatesBottom[i],
            bb_width:bbWidths[i],
            bb_height:bbHeights[i],
            bb_center_x:bbCentersX[i],
            bb_center_y:bbCentersY[i],
            bb_confidence:bbConfidences[i],
            bb_cls:bbCls[i],
            bb_label:bbLabels[i]
          }, { transaction : transaction });

          savedDetectedCocoas.push(newDetectedCocoa);
        }

        await transaction.commit();
        return {
          ...savedAnalysis.dataValues,
          detected_cocoas : savedDetectedCocoas
        };
      }catch(error){
        await transaction.rollback();
        throw error;
      }
    }catch(error){
      console.log(error)
      throw error;
    }
  }  
  
  static async getAll(userId) {  
    return await AnalysisHistory.findAll({
      where: {
        user_id: userId,
        is_deleted: false,
      },
      attributes: {
        exclude : ['solution_en', 'solution_id','prevention_en', 'prevention_id', 'is_deleted', 'user_id']
      }
    });  
  }  
  
  static async getById(id) {  
    return await AnalysisHistory.findOne({
      where: {
        session_id: id,
        is_deleted: false
      },
      attributes: {
        exclude : ['is_deleted', 'user_id']
      },
      include : [
        {
          model : DetectedCocoa,
          as: "detected_cocoas",
          attributes: {
            exclude : ['is_deleted']
          },
        }
      ]
    });  
  }  
  
  static async update(id, data) {  
    const analysisHistory = await AnalysisHistory.findByPk(id);  
    if (!analysisHistory) return null;  
  
    Object.assign(analysisHistory, data);  
    await analysisHistory.save();  
  
    return analysisHistory;  
  }  
  
  static async delete(id) {  
    const analysisHistory = await AnalysisHistory.findByPk(id);  
    if (!analysisHistory) return null;  
    await analysisHistory.update({ is_deleted: true });  
    return true;  
  }  
}  

async function checkIfUserAnalysisHistoryHasExceededLimit(userId){
  const count = await AnalysisHistory.count({
    where : {
      user_id : userId,
      is_deleted : false
    }
  });

  if(count >= MAX_ANALYSIS_HISTORY_EACH_USER){
      const oldest = await AnalysisHistory.findOne({
        where : {
          user_id : userId,
          is_deleted : false
        },
        order : [["date", "ASC"]]
      });

      if(oldest){
        // Optionally delete the file associated with this session
          const imagePath = path.join(__dirname, "../public/analysis", oldest.session_image);
          fs.unlink(imagePath, (err) => {
            if (err) console.error("Failed to delete old image:", err);
          });

          await oldest.destroy();
      }
  }
  
}

const mapDiseaseIdToName = new Map([
  [1, "Blackpod"],
  [2, "Healthy"],
  [3, "Helopeltis"],
  [4, "Pod Borer"]
]);

  
async function getSolutionAndPreventionsFromLLM(
  detectedDiseaseIds,
  latestUserSensorDataOverview,
){
  const API_URL = 'https://dashscope-intl.aliyuncs.com/api/v1/services/aigc/text-generation/generation';

  try {
      const totalDetectedCocoas = detectedDiseaseIds.length;
      let detectedDiseasesDescriptionString = "";

      mapDiseaseIdToName.forEach((value, key) => {
        const count = detectedDiseaseIds.filter(id => id === key).length;
        
        if(count > 0){
          detectedDiseasesDescriptionString += `${count} ${value} Cocoa, `;
        }
        
      });

      if(detectedDiseasesDescriptionString === ""){
        return null;
      }

      const prompt = `
      I got ${totalDetectedCocoas} cocoa, here is the detailed division of the cocoa :
      ${detectedDiseasesDescriptionString}
      Also, last seven previous day, the sensors show that the average value of temperature each day (in °C) are ${latestUserSensorDataOverview.temperature}, soil moisture (in %) are ${latestUserSensorDataOverview.humidity}, and light intensity (in Lux) are ${latestUserSensorDataOverview.light_intensity}.

      First, analyze whether there are any unusual or problematic environmental patterns from the sensor data that may have contributed to the detected diseases (e.g., consistently high humidity, low light intensity, abnormal temperature trends). Based on that analysis, provide both the solution and the prevention steps.

      The solution and prevention must be directly based on and aligned with the sensor data and the diseases detected — do not generalize or assume anything beyond the provided data. Use maximum detail and word count available (500 words each). Your response should help users understand how the specific environmental conditions might have led to the issues and how to address them accordingly.

      For the Indonesian version (solution_id and prevention_id), please use simple and easy-to-understand words suitable for farmers, especially those who may have low levels of formal education.

      Just answer directly with this exact JSON format (no introductions, no extra explanation), starting with '{' and ending with '}':

      {
            "solution_en" : (Type String),
            "prevention_en" : (Type String),
            "solution_id" : (Type String),
            "prevention_id" : (Type String)
      }
      `;



    console.log(prompt);

    const response = await axios.post(
      API_URL,
      {
        model: 'qwen-plus',
        input: {
          prompt: prompt
        }
      },
      {
        headers: {
          'Authorization': `Bearer ${process.env.ALIBABA_MODEL_API_KEY}`,
          'Content-Type': 'application/json'
        }
      }
    );

    const text = response.data.output.text;
    console.log(text);
    const responseInJson = JSON.parse(text);

    if(responseInJson.solution_en && responseInJson.prevention_en && responseInJson.solution_id && responseInJson.prevention_id){
      return responseInJson;
    }else{
      return null;
    }
  } catch (error) {
    console.error("❌ Error calling model:", error.response?.data || error.message);

    return null;
  }
}

async function getSolutionAndPreventionsFromLLMGroqVersion(
  detectedDiseaseIds,
  latestUserSensorDataOverview,
){

  try {

    const groq = new Groq({
        apiKey: process.env.GROQ_API_KEY,
    });

      const totalDetectedCocoas = detectedDiseaseIds.length;
      let detectedDiseasesDescriptionString = "";

      mapDiseaseIdToName.forEach((value, key) => {
        const count = detectedDiseaseIds.filter(id => id === key).length;
        
        if(count > 0){
          detectedDiseasesDescriptionString += `${count} ${value} Cocoa, `;
        }
        
      });

      if(detectedDiseasesDescriptionString === ""){
        return null;
      }

      const prompt = `
      I got ${totalDetectedCocoas} cocoa, here is the detailed division of the cocoa :
      ${detectedDiseasesDescriptionString}
      Also, last seven previous day, the sensors show that the average value of temperature each day (in °C) are ${latestUserSensorDataOverview.temperature}, soil moisture (in %) are ${latestUserSensorDataOverview.humidity}, and light intensity (in Lux) are ${latestUserSensorDataOverview.light_intensity}.

      First, analyze whether there are any unusual or problematic environmental patterns from the sensor data that may have contributed to the detected diseases (e.g., consistently high humidity, low light intensity, abnormal temperature trends). Based on that analysis, provide both the solution and the prevention steps.

      The solution and prevention must be directly based on and aligned with the sensor data and the diseases detected — do not generalize or assume anything beyond the provided data. Use maximum detail and word count available (500 words each). Your response should help users understand how the specific environmental conditions might have led to the issues and how to address them accordingly.

      For the Indonesian version (solution_id and prevention_id), please use simple and easy-to-understand words suitable for farmers, especially those who may have low levels of formal education.

      Just answer directly with this exact JSON format (no introductions, no extra explanation), starting with '{' and ending with '}':

      {
            "solution_en" : (Type String),
            "prevention_en" : (Type String),
            "solution_id" : (Type String),
            "prevention_id" : (Type String)
      }
      `;


    console.log(prompt);

    // System prompt yang akan mengarahkan AI
    const SYSTEM_PROMPT = `
    You are an agricultural expert who provides clear, concise, and straightforward explanations to cocoa farmers in Indonesia.
    Explain each control method (Field Sanitation, Pruning, Regular Harvesting, Fertilization, Fruit Wrapping, Biological Control, Chemical Control, and Mechanical Control) in detail for every pest or disease.
    Use language that is easy for farmers to understand.
    `;

    const chatCompletion = await groq.chat.completions.create({
            messages: [
                {
                    role: "system",
                    content: SYSTEM_PROMPT,
                },
                {
                    role: "user",
                    content: prompt,
                }
            ],
            model: "meta-llama/llama-4-scout-17b-16e-instruct", // Ganti dengan model yang Anda inginkan, misal llama-4-scout jika tersedia
            temperature: 0.5,
            max_tokens: 2048,
            top_p: 1,
            stop: null,
            stream: false,
    });

    const text = chatCompletion.choices[0].message.content;
    console.log("GROQ!")
    console.log(text);
    const responseInJson = JSON.parse(text);

    console.log("HERE");
    if(responseInJson.solution_en && responseInJson.prevention_en && responseInJson.solution_id && responseInJson.prevention_id){
      return responseInJson;
    }else{
      return null;
    }
  } catch (error) {
    console.error("❌ Error calling model:", error.response?.data || error.message);

    return null;
  }
}


async function getDefaultSolutionResIdOfInfectedDiseases(detectedDiseaseIds) {
  
  const doesContainBlackpod = detectedDiseaseIds.some(id => id === 1);
  const doesContainPodBorer = detectedDiseaseIds.some(id => id === 4);
  const doesContainHelopeltis = detectedDiseaseIds.some(id => id === 3);

  let solution_en;
  let solution_id;
  let prevention_en;
  let prevention_id;

  if (doesContainBlackpod && doesContainPodBorer && doesContainHelopeltis) {
    i18n.setLocale("en");
    solution_en = i18n.__("all_default_solution_disease");
    prevention_en = i18n.__("all_default_prevention_disease");
    i18n.setLocale("id");
    solution_id = i18n.__("all_default_solution_disease");
    prevention_id = i18n.__("all_default_prevention_disease");

    return {
      solution_en : solution_en,
      prevention_en : prevention_en,
      solution_id : solution_id,
      prevention_id : prevention_id
    }
  }

  if (doesContainBlackpod && doesContainPodBorer) {
    i18n.setLocale("en");
    solution_en = i18n.__("blackpod_pod_borer_default_solution_disease");
    prevention_en = i18n.__("blackpod_pod_borer_default_prevention_disease");
    i18n.setLocale("id");
    solution_id = i18n.__("blackpod_pod_borer_default_solution_disease");
    prevention_id = i18n.__("blackpod_pod_borer_default_prevention_disease");

    return {
      solution_en : solution_en,
      prevention_en : prevention_en,
      solution_id : solution_id,
      prevention_id : prevention_id
    }
  }

  if (doesContainBlackpod && doesContainHelopeltis) {
    i18n.setLocale("en");
    solution_en = i18n.__("blackpod_helopeltis_default_solution_disease");
    prevention_en = i18n.__("blackpod_helopeltis_default_prevention_disease");
    i18n.setLocale("id");
    solution_id = i18n.__("blackpod_helopeltis_default_solution_disease");
    prevention_id = i18n.__("blackpod_helopeltis_default_prevention_disease");

    return {
      solution_en : solution_en,
      prevention_en : prevention_en,
      solution_id : solution_id,
      prevention_id : prevention_id
    }
  }

  if (doesContainPodBorer && doesContainHelopeltis) {
    i18n.setLocale("en");
    solution_en = i18n.__("pod_borer_helopeltis_default_solution_disease");
    prevention_en = i18n.__("pod_borer_helopeltis_default_prevention_disease");
    i18n.setLocale("id");
    solution_id = i18n.__("pod_borer_helopeltis_default_solution_disease");
    prevention_id = i18n.__("pod_borer_helopeltis_default_prevention_disease");

    return {
      solution_en : solution_en,
      prevention_en : prevention_en,
      solution_id : solution_id,
      prevention_id : prevention_id
    }
  }

  if (doesContainBlackpod) {
    i18n.setLocale("en");
    solution_en = i18n.__("blackpod_default_solution_disease");
    prevention_en = i18n.__("blackpod_default_prevention_disease");
    i18n.setLocale("id");
    solution_id = i18n.__("blackpod_default_solution_disease");
    prevention_id = i18n.__("blackpod_default_prevention_disease");

    return {
      solution_en : solution_en,
      prevention_en : prevention_en,
      solution_id : solution_id,
      prevention_id : prevention_id
    }
  }

  if (doesContainPodBorer) {
    i18n.setLocale("en");
    solution_en = i18n.__("pod_borer_default_solution_disease");
    prevention_en = i18n.__("pod_borer_default_prevention_disease");
    i18n.setLocale("id");
    solution_id = i18n.__("pod_borer_default_solution_disease");
    prevention_id = i18n.__("pod_borer_default_prevention_disease");

    return {
      solution_en : solution_en,
      prevention_en : prevention_en,
      solution_id : solution_id,
      prevention_id : prevention_id
    } 
  }

  if (doesContainHelopeltis) {
    i18n.setLocale("en");
    solution_en = i18n.__("helopeltis_default_solution_disease");
    prevention_en = i18n.__("helopeltis_default_prevention_disease");
    i18n.setLocale("id");
    solution_id = i18n.__("helopeltis_default_solution_disease");
    prevention_id = i18n.__("helopeltis_default_prevention_disease");

    return {
      solution_en : solution_en,
      prevention_en : prevention_en,
      solution_id : solution_id,
      prevention_id : prevention_id
    } 
  }

    i18n.setLocale("en");
    solution_en = i18n.__("none_default_solution_disease");
    prevention_en = i18n.__("none_default_prevention_disease");
    i18n.setLocale("id");
    solution_id = i18n.__("none_default_solution_disease");
    prevention_id = i18n.__("none_default_prevention_disease");

    return {
      solution_en : solution_en,
      prevention_en : prevention_en,
      solution_id : solution_id,
      prevention_id : prevention_id
    } 
}

module.exports = AnalysisHistoryService;  
