import { mutation } from "./_generated/server";

export const insertIndonesianFood = mutation({
  args: {},
  handler: async (ctx) => {
    const indonesianFoods = [
      { name: "Nasi Putih", cal: 130, prot: 2.7, carb: 28, fat: 0.3 },
      { name: "Nasi Goreng", cal: 250, prot: 5.6, carb: 35, fat: 10 },
      { name: "Tempe Mendoan", cal: 200, prot: 8, carb: 14, fat: 12 },
      { name: "Tempe Goreng", cal: 193, prot: 11, carb: 9, fat: 12 },
      { name: "Tahu Goreng", cal: 115, prot: 9, carb: 2, fat: 8.5 },
      { name: "Ayam Bakar", cal: 200, prot: 22, carb: 3, fat: 10 },
      { name: "Ayam Goreng (Paha)", cal: 246, prot: 21, carb: 0, fat: 17 },
      { name: "Rendang Sapi", cal: 300, prot: 25, carb: 2, fat: 20 },
      { name: "Sate Ayam (Bumbu Kacang)", cal: 150, prot: 15, carb: 5, fat: 8 },
      { name: "Ketoprak", cal: 280, prot: 12, carb: 35, fat: 10 },
      { name: "Mie Goreng Instan", cal: 380, prot: 8, carb: 52, fat: 15 },
      { name: "Soto Ayam", cal: 120, prot: 10, carb: 5, fat: 6 },
      { name: "Gado-Gado", cal: 200, prot: 8, carb: 20, fat: 10 },
      { name: "Bakso Sapi Kuah", cal: 160, prot: 12, carb: 10, fat: 8 },
      { name: "Pisang Goreng", cal: 140, prot: 1, carb: 22, fat: 6 },
      { name: "Es Teh Manis", cal: 90, prot: 0, carb: 22, fat: 0 },
      { name: "Martabak Telur", cal: 230, prot: 10, carb: 15, fat: 15 },
      { name: "Indomie Goreng", cal: 380, prot: 8, carb: 54, fat: 14 },
      { name: "Nasi Padang (Komplit)", cal: 500, prot: 25, carb: 60, fat: 20 },
      { name: "Pecel Lele", cal: 250, prot: 16, carb: 5, fat: 18 }
    ];

    let count = 0;

    for (const food of indonesianFoods) {
      const existing = await ctx.db
        .query("foodDictionary")
        .withIndex("by_name", (q) => q.eq("name", food.name))
        .unique();
      
      if (!existing) {
        await ctx.db.insert("foodDictionary", food);
        count++;
      }
    }

    return `Berhasil menambahkan ${count} menu khas Indonesia ke dalam foodDictionary.`;
  },
});
