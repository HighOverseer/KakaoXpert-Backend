const Disease = require("./disease");
const ShopItem = require("./shopItem");
const VarietyInfo = require("./varietyInfo");

const seedDatabase = async () => {
    try {

        await Disease.create({locale_code: "blackpod"});
        await Disease.create({locale_code: "none"});
        await Disease.create({locale_code: "helopeltis"});
        await Disease.create({locale_code: "pod_borer"});
        
        await VarietyInfo.create({
        variety: "Criollo",
        max_price: 2000,
        is_deleted: false
        });

        await VarietyInfo.create({
        variety: "Forastero",
        max_price: 2100,
        is_deleted: false
        });

        await VarietyInfo.create({
        variety: "Trinitario",
        max_price: 2200,
        is_deleted: false
        });


        console.log("Database seeded successfully");
    } catch (error) {
        console.error("Error seeding database:", error);
    }
};

module.exports = seedDatabase;