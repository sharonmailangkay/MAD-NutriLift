import { action } from "./_generated/server";
import { v } from "convex/values";
import { api } from "./_generated/api";

/**
 * NUTRIKUY AI (ADVANCED STABLE MODE)
 * Logika yang lebih teliti dalam membedakan konteks pertanyaan user.
 */
export const askNutriKuy = action({
  args: {
    userId: v.id("users"),
    message: v.string(),
  },
  handler: async (ctx, args) => {
    const todayLogs: any = await ctx.runQuery(api.food.getTodayLogs, { userId: args.userId });
    const todayActivities: any = await ctx.runQuery(api.activities.getTodayActivities, { userId: args.userId });
    const userInfo: any = await ctx.runQuery(api.users.getUser, { userId: args.userId });

    const totalCalIn = todayLogs.reduce((sum: number, log: any) => sum + log.calories, 0);
    const totalCalOut = todayActivities.reduce((sum: number, act: any) => sum + act.caloriesBurned, 0);
    const netCalories = (totalCalIn as number) - (totalCalOut as number);
    
    const userMessage = args.message.toLowerCase();
    const userName = userInfo?.name || "Teman";
    const userGoal = userInfo?.healthGoals?.[0] || "Sehat";

    // 1. Logika Olahraga/Latihan (Dahulukan agar tidak tertukar dengan status kalori)
    if (userMessage.includes("olahraga") || userMessage.includes("lari") || userMessage.includes("gym") || userMessage.includes("latihan")) {
      if (userGoal.includes("Bulking")) {
        return `Untuk program Bulking kamu, ${userName}, fokuslah pada Progressive Overload di latihan beban. 🏋️‍♂️\n\nSaran latihan: Bench Press, Deadlift, atau Squat. Targetkan 8-12 repetisi per set untuk merangsang pertumbuhan otot maksimal!`;
      } else if (userGoal.includes("Turunkan Berat Badan")) {
        return `Kombinasi HIIT dan kardio sangat efektif untuk ${userGoal}. 🏃‍♂️\n\nCoba lari interval atau lompat tali selama 20-30 menit untuk membakar lemak lebih cepat!`;
      }
      return `Sudah membakar ${totalCalOut} kalori hari ini? Mantap! Teruslah bergerak sesuai jadwal latihanmu ya.`;
    }

    // 2. Logika Saran Menu/Makan
    if (userMessage.includes("makan") || userMessage.includes("menu") || userMessage.includes("rekomendasi") || userMessage.includes("lapar")) {
      if (userGoal.includes("Bulking")) {
        return `Lagi lapar, ${userName}? Untuk Bulking, pastikan surplus kalori! 🍖\n\nCoba makan Nasi Ayam Goreng atau Daging Sapi dengan porsi sedikit lebih banyak dari biasanya. Jangan lupa sayurnya!`;
      }
      return `Pilih makanan yang sesuai dengan target ${userGoal} kamu ya. Tadi kamu baru mengonsumsi ${totalCalIn} kalori.`;
    }

    // 3. Logika Status Kalori (Hanya jika tidak ada kata kunci olahraga/makan)
    if (userMessage.includes("saran") || userMessage.includes("bagaimana") || userMessage.includes("kalori") || userMessage.includes("status")) {
      return `Halo ${userName}! Status kamu hari ini: Masuk ${totalCalIn} kcal, Keluar ${totalCalOut} kcal. Net kalori: ${netCalories} kcal.\n\nSangat baik untuk mendukung program ${userGoal} kamu!`;
    }

    // 4. Greetings
    if (userMessage.includes("halo") || userMessage.includes("hi") || userMessage.includes("pagi") || userMessage.includes("siang") || userMessage.includes("malam")) {
      return `Halo ${userName}! Saya NutriKuy, asisten ${userGoal} kamu. Ada yang seru hari ini?`;
    }

    return `Pertanyaan menarik! Berdasarkan profil ${userGoal} kamu, saya menyarankan untuk tetap konsisten menjaga pola makan dan latihan. Ada lagi yang ingin kamu tanyakan?`;
  },
});
