import React, { useEffect, useState } from 'react';
import { StyleSheet, View, Text, ScrollView, Dimensions, ActivityIndicator } from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { Ionicons } from '@expo/vector-icons';
import { useQuery } from 'convex/react';
import { api } from '@/convex/_generated/api';
import AsyncStorage from '@react-native-async-storage/async-storage';
import MapView, { Polyline } from 'react-native-maps';

const { width } = Dimensions.get('window');

export default function HistoryScreen() {
  const [userId, setUserId] = useState<string | null>(null);

  useEffect(() => {
    const getUserId = async () => {
      const id = await AsyncStorage.getItem('userId');
      setUserId(id);
    };
    getUserId();
  }, []);

  const activities = useQuery(api.activities.getAllActivities, userId ? { userId: userId as any } : "skip");

  if (activities === undefined) {
    return (
      <View style={[styles.container, { justifyContent: 'center', alignItems: 'center' }]}>
        <ActivityIndicator size="large" color="#10B981" />
      </View>
    );
  }

  // MENGELOLA DATA UNTUK GRAFIK (7 Hari Terakhir)
  const last7Days = Array.from({ length: 7 }).map((_, i) => {
    const d = new Date();
    d.setDate(d.getDate() - (6 - i));
    d.setHours(0, 0, 0, 0);
    return d;
  });

  const chartData = last7Days.map(date => {
    const dayEnd = new Date(date);
    dayEnd.setHours(23, 59, 59, 999);
    
    // Total kalori di hari ini
    const calories = activities
      .filter(act => act.timestamp >= date.getTime() && act.timestamp <= dayEnd.getTime())
      .reduce((sum, act) => sum + act.caloriesBurned, 0);
      
    return {
      label: date.toLocaleDateString('id-ID', { weekday: 'short' }),
      calories
    };
  });

  const maxCalories = Math.max(...chartData.map(d => d.calories), 500); // Minimal 500 sebagai batas atas grafik

  return (
    <View style={styles.container}>
      <LinearGradient colors={['#065F46', '#064E3B']} style={styles.header}>
        <Text style={styles.headerTitle}>Analitik Olahraga 📊</Text>
        <Text style={styles.headerSub}>Rekam jejak perjuangan keringat Anda.</Text>
      </LinearGradient>

      <ScrollView contentContainerStyle={styles.scrollContent} showsVerticalScrollIndicator={false}>
        
        {/* CHART SECTION */}
        <View style={styles.chartCard}>
           <Text style={styles.sectionTitle}>Pembakaran 7 Hari Terakhir</Text>
           <View style={styles.chartContainer}>
             {chartData.map((data, index) => {
               const barHeight = (data.calories / maxCalories) * 150; // Max height 150px
               return (
                 <View key={index} style={styles.barWrapper}>
                   <Text style={styles.barValue}>{data.calories > 0 ? data.calories : ''}</Text>
                   <View style={styles.barTrack}>
                     <LinearGradient 
                        colors={['#10B981', '#34D399']} 
                        style={[styles.barFill, { height: barHeight === 0 ? 4 : barHeight }]} 
                     />
                   </View>
                   <Text style={styles.barLabel}>{data.label}</Text>
                 </View>
               )
             })}
           </View>
        </View>

        {/* RIWAYAT TERBARU SECTION */}
        <Text style={[styles.sectionTitle, { marginLeft: 5, marginBottom: 15 }]}>Riwayat Aktivitas Peta</Text>

        {activities.length === 0 ? (
           <View style={styles.emptyState}>
             <Ionicons name="footsteps" size={40} color="#D1D5DB" />
             <Text style={styles.emptyText}>Belum ada riwayat aktivitas. Yuk lari ke luar!</Text>
           </View>
        ) : (
           activities.map((act) => {
             const dateStr = new Date(act.timestamp).toLocaleDateString('id-ID', { day: 'numeric', month: 'short', hour: '2-digit', minute: '2-digit' });
             const hasRoute = act.routeCoords && act.routeCoords.length > 0;
             const route = act.routeCoords || [];
             
             // Cari pusat map jika punya route
             const centerCoord = hasRoute ? route[Math.floor(route.length / 2)] : null;

             return (
               <View key={act._id} style={styles.activityCard}>
                 <View style={styles.activityHeader}>
                    <View style={styles.activityAvatar}>
                      <Ionicons name="walk" size={20} color="#fff" />
                    </View>
                    <View style={{ flex: 1 }}>
                      <Text style={styles.activityName}>{act.activityName}</Text>
                      <Text style={styles.activityDate}>{dateStr}</Text>
                    </View>
                    <View style={styles.statsBadge}>
                      <Text style={styles.statsBadgeText}>{act.caloriesBurned} Kkal</Text>
                    </View>
                 </View>
                 
                 <View style={styles.activityMeta}>
                   <View style={styles.metaBadge}>
                     <Ionicons name="time" size={14} color="#059669" />
                     <Text style={styles.metaText}>{act.duration} Menit</Text>
                   </View>
                   {act.location ? (
                     <View style={styles.metaBadge}>
                       <Ionicons name="location" size={14} color="#059669" />
                       <Text style={styles.metaText} numberOfLines={1}>{act.location}</Text>
                     </View>
                   ) : null}
                 </View>

                 {/* MINI MAP RENDERING JIKA ADA TRACING ROUTE */}
                 {hasRoute && centerCoord && (
                   <View style={styles.mapContainer}>
                      <MapView
                        style={styles.mapShot}
                        initialRegion={{
                          latitude: centerCoord.latitude,
                          longitude: centerCoord.longitude,
                          latitudeDelta: 0.015,
                          longitudeDelta: 0.015,
                        }}
                        scrollEnabled={false}
                        zoomEnabled={false}
                        pitchEnabled={false}
                      >
                         <Polyline
                           coordinates={route}
                           strokeColor="#EF4444" // Garis merah nyala di maps history
                           strokeWidth={4}
                           lineJoin="round"
                         />
                      </MapView>
                   </View>
                 )}
               </View>
             )
           })
        )}
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#F9FAFB' },
  header: {
    paddingTop: 60, paddingBottom: 30, paddingHorizontal: 25,
    borderBottomLeftRadius: 35, borderBottomRightRadius: 35,
    elevation: 5, shadowColor: '#000', shadowOpacity: 0.2, shadowRadius: 10, shadowOffset: {height: 5, width: 0}
  },
  headerTitle: { color: '#fff', fontSize: 28, fontWeight: '900' },
  headerSub: { color: '#D1FAE5', fontSize: 14, marginTop: 5 },
  
  scrollContent: { padding: 20, paddingBottom: 100 },
  
  chartCard: { backgroundColor: '#fff', borderRadius: 20, padding: 20, marginBottom: 25, elevation: 3, shadowColor: '#000', shadowOffset: { width: 0, height: 2 }, shadowOpacity: 0.05, shadowRadius: 10 },
  sectionTitle: { fontSize: 16, fontWeight: '800', color: '#111827', marginBottom: 20 },
  
  chartContainer: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'flex-end', height: 180 },
  barWrapper: { alignItems: 'center', flex: 1 },
  barValue: { fontSize: 10, color: '#6B7280', marginBottom: 5, fontWeight: 'bold' },
  barTrack: { height: 150, width: 14, backgroundColor: '#F3F4F6', borderRadius: 10, justifyContent: 'flex-end', overflow: 'hidden' },
  barFill: { width: '100%', borderRadius: 10 },
  barLabel: { fontSize: 11, color: '#9CA3AF', marginTop: 10, fontWeight: '600' },

  activityCard: { backgroundColor: '#fff', borderRadius: 20, padding: 20, marginBottom: 15, elevation: 2, shadowColor: '#000', shadowOffset: { width: 0, height: 1 }, shadowOpacity: 0.05, shadowRadius: 8, borderWidth: 1, borderColor: '#F3F4F6' },
  activityHeader: { flexDirection: 'row', alignItems: 'center', marginBottom: 15 },
  activityAvatar: { width: 45, height: 45, borderRadius: 25, backgroundColor: '#10B981', justifyContent: 'center', alignItems: 'center', marginRight: 15 },
  activityName: { fontSize: 16, fontWeight: '800', color: '#111827' },
  activityDate: { fontSize: 12, color: '#6B7280', marginTop: 2 },
  statsBadge: { backgroundColor: '#FEE2E2', paddingHorizontal: 12, paddingVertical: 6, borderRadius: 12 },
  statsBadgeText: { fontSize: 13, fontWeight: 'bold', color: '#B91C1C' },
  
  activityMeta: { flexDirection: 'row', flexWrap: 'wrap', gap: 10, marginBottom: 10 },
  metaBadge: { flexDirection: 'row', alignItems: 'center', backgroundColor: '#ECFDF5', paddingHorizontal: 10, paddingVertical: 5, borderRadius: 8, gap: 5 },
  metaText: { fontSize: 12, color: '#065F46', fontWeight: '600', maxWidth: 150 },

  mapContainer: { width: '100%', height: 120, borderRadius: 15, overflow: 'hidden', marginTop: 10, borderWidth: 1, borderColor: '#E5E7EB' },
  mapShot: { flex: 1 },

  emptyState: { alignItems: 'center', padding: 40, backgroundColor: '#fff', borderRadius: 20 },
  emptyText: { color: '#9CA3AF', marginTop: 10, fontSize: 13 }
});
