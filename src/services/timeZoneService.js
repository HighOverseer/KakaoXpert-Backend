const axios = require('axios');

class TimeZoneService{
    static async getTime(clientIp){
        const testIp = '103.31.38.245'; 
        //console.log(clientIp);

        const geoRes = await axios.get(`http://ip-api.com/json/${testIp}?fields=status,message,timezone`);
        console.log(geoRes.data);
        if(geoRes.data.status === "success"){
            const timezone = geoRes.data.timezone;

            const now = new Date().toLocaleString("en-US",{ timeZone : timezone});

            return {
                current_time : now,
                timezone : timezone
            };
        }else{
            return null;
        }    
    }
}

module.exports = TimeZoneService