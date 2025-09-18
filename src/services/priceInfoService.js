const CocoaPriceInfo = require("../models/cocoaPriceInfo");
const Disease = require("../models/disease");
const sequelize = require("../config/database");  

class PriceInfoService{
    
    static cachedPriceInfo = new Map();

    static async getAll(){

        let today = new Date();
        const todayDateString = this.formatDate(today);

        let cachedPriceInfo = this.cachedPriceInfo[todayDateString];
        if(cachedPriceInfo){
            return cachedPriceInfo;
        }

        const cocoaDiseases = await Disease.findAll();
        const cocoaDiseaseIds = cocoaDiseases.map(element => element.disease_id);

        if(!cocoaDiseaseIds){
            return null;
        }

        const currentHighestAndLowestPrice = [];
        const sellPriceAtZeroPercentDamageLevelEachDiseases = [];
        for(let i = 0; i < cocoaDiseaseIds.length; i++){
            const currentDiseaseId = cocoaDiseaseIds[i];

            const highest = await sequelize.query(`
                SELECT * FROM cocoa_price_infos
                WHERE disease_id = ${currentDiseaseId}
                ORDER BY date DESC, price_in_idr DESC
                LIMIT 1
            `);

            const lowest = await sequelize.query(`
                SELECT * FROM cocoa_price_infos
                WHERE disease_id = ${currentDiseaseId}
                ORDER BY date DESC, price_in_idr ASC
                LIMIT 1
            `);

            if(highest.length < 1 || lowest.length < 1){
                return null;
            }
            
            const highestPriceInfoForSelectedDisease = highest[0][0];
            const lowestPriceInfoForSelectedDisease = lowest[0][0];
            const {
                sellPriceDecreasingRatePerOnePercentDamage,
                sellPriceAtZeroPercentDamage
            } = this.getSellPriceDecreasingRatePerOnePercentDamageLevel(
                lowestPriceInfoForSelectedDisease.damage_level,
                highestPriceInfoForSelectedDisease.damage_level,
                lowestPriceInfoForSelectedDisease.price_in_idr,
                highestPriceInfoForSelectedDisease.price_in_idr
            );

            sellPriceAtZeroPercentDamageLevelEachDiseases.push(sellPriceAtZeroPercentDamage);

            currentHighestAndLowestPrice.push({
                disease_id : currentDiseaseId,
                highest_price : highest[0][0].price_in_idr,
                lowest_price : lowest[0][0].price_in_idr,
                sell_price_decreasing_rate_per_one_percent_damage_level : sellPriceDecreasingRatePerOnePercentDamage
            });
        }
        if(sellPriceAtZeroPercentDamageLevelEachDiseases.length < 1){
            return null;
        }
        let total = 0;

        sellPriceAtZeroPercentDamageLevelEachDiseases.forEach(element => {
            total += element;
        });
        let currentAverageSellPrice = total / sellPriceAtZeroPercentDamageLevelEachDiseases.length;

        let yesterday = new Date();
        yesterday.setDate(today.getDate() - 1);
        const previousDayPriceInfo = this.cachedPriceInfo[this.formatDate(yesterday)];

        let rateAverageSellPriceFromPreviousDays = null;

        let averageSellPriceFromPrevious = null;

        if(previousDayPriceInfo){
            averageSellPriceFromPrevious = previousDayPriceInfo.average_sell_price;
            rateAverageSellPriceFromPreviousDays = (currentAverageSellPrice / previousDayPriceInfo.average_sell_price) - 1;
        }
        const currentDayPriceInfo = {
                average_sell_price : currentAverageSellPrice,
                average_sell_price_previous : averageSellPriceFromPrevious,
                rate_from_previous : rateAverageSellPriceFromPreviousDays,
                latest_disease_price_info : currentHighestAndLowestPrice,
              
        }
        this.cachedPriceInfo[todayDateString] = currentDayPriceInfo;
        return currentDayPriceInfo;
    }


    static getSellPriceDecreasingRatePerOnePercentDamageLevel(
        highestDamageLevel,
        lowestDamageLevel,
        highestDamageLevelPrice,
        lowestDamageLevelPrice,
    ){
        //Check for Disease.None a.k.a Healthy
        if(highestDamageLevel === lowestDamageLevel && highestDamageLevelPrice == lowestDamageLevelPrice){
            return {
                sellPriceDecreasingRatePerOnePercentDamage : 0,
                sellPriceAtZeroPercentDamage : lowestDamageLevelPrice
        };
        }

        const onePercent = 0.01;
        const zeroPercent = 0.0;

        const sellPriceAtOnePercentDamage = highestDamageLevelPrice - (((highestDamageLevel - onePercent) / (highestDamageLevel - lowestDamageLevel)) * (highestDamageLevelPrice - lowestDamageLevelPrice));
        const sellPriceAtZeroPercentDamage = highestDamageLevelPrice - (((highestDamageLevel - zeroPercent) / (highestDamageLevel - lowestDamageLevel)) * (highestDamageLevelPrice - lowestDamageLevelPrice));

        let sellPriceDecreasingRatePerOnePercentDamage = sellPriceAtZeroPercentDamage - sellPriceAtOnePercentDamage;

        if(sellPriceDecreasingRatePerOnePercentDamage < 0){
            sellPriceDecreasingRatePerOnePercentDamage = 0;
        }

        return {
            sellPriceDecreasingRatePerOnePercentDamage : sellPriceDecreasingRatePerOnePercentDamage,
            sellPriceAtZeroPercentDamage : sellPriceAtZeroPercentDamage
        };
    }

    static formatDate(date) {
        const year = date.getFullYear();
        const month = String(date.getMonth() + 1).padStart(2, '0'); // Months are 0-indexed
        const day = String(date.getDate()).padStart(2, '0');

        return `${year}-${month}-${day}`;
    }

}

module.exports = PriceInfoService;