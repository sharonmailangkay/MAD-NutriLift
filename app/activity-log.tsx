LOG % c[CONVEX A(ai: askNutriKuy)][ERROR] color: rgb(0, 145, 255) 'Gemini API Error Detail:' '{"code":429,"message":"You exceeded your current quota, please check your plan and billing details. For more information on this error, head to: https://ai.google.dev/gemini-api/docs/rate-limits. To monitor your current usage, head to: https://ai.dev/rate-limit. \\n* Quota exceeded for metric: generativelanguage.googleapis.com/generate_content_free_tier_requests, limit: 0, model: gemini-2.0-flash\\n* Quota exceeded for metric: generativelanguage.googleapis.com/generate_content_free_tier_requests, limit: 0, model: gemini-2.0-flash\\n* Quota exceeded for metric: generativelanguage.googleapis.com/generate_content_free_tier_input_token_count, limit: 0, model: gemini-2.0-flash\\nPlease retry in 28.550790561s.","status":"RESOURCE_EXHAUSTED","details":[{"@type":"type.googleapis.com/google.rpc.Help","links":[{"description":"Learn more about Gemini API quotas","url":"https://ai.google.dev/gemini-api/docs/rate-limits"}]},{"@type":"type.googleapis.com/google.rpc.QuotaFailure","violations":[{"quotaMetric":"generativelanguage.googleapis.com/generate_content_free_tier_requests","quotaId":"GenerateRequestsPerDayPerProjectPerModel-FreeTier","quotaDimensions":{"model":"gemini-2.0-flash","location":"global"}},{"quotaMetric":"generativelanguage.googleapis.com/generate_content_free_tier_requests","quotaId":"GenerateRequestsPerMinutePerProjectPerModel-FreeTier","quotaDimensions":{"location":"global","model":"gemini-2.0-flash"}},{"quotaMetric":"generativelanguage.googleapis.com/generate_content_free_tier_input_token_count","quotaId":"GenerateContentInputTokensPerModelPerMinute-FreeTier","quotaDimensions":{"model":"gemini-2.0-flash","location":"global"}}]},{"@type":"type.googleapis.com/google.rpc.RetryInfo","retryDelay":"28s"}]}'import React, { useState, useEffect, useRef } from 'react';
import { StyleSheet, View, Text, TextInput, TouchableOpacity, ScrollView, Alert, KeyboardAvoidingView, Platform, ActivityIndicator, Dimensions } from 'react-native';
import { useMutation } from 'convex/react';
import { api } from '@/convex/_generated/api';
import { Ionicons } from '@expo/vector-icons';
import { useRouter, Stack } from 'expo-router';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { LinearGradient } from 'expo-linear-gradient';
import * as Location from 'expo-location';
import MapView, { Polyline, Marker } from 'react-native-maps';

const { width } = Dimensions.get('window');

export default function ActivityLogScreen() {
  const router = useRouter();

  const [tabMode, setTabMode] = useState<'manual' | 'live'>('manual');

  const [activityName, setActivityName] = useState('');
  const [duration, setDuration] = useState('');
  const [caloriesBurned, setCaloriesBurned] = useState('');
  const [locationName, setLocationName] = useState('');
  const [loading, setLoading] = useState(false);
  const [userId, setUserId] = useState<string | null>(null);

  // Live tracking states
  const [isTracking, setIsTracking] = useState(false);
  const [secondsElapsed, setSecondsElapsed] = useState(0);
  const timerRef = useRef<NodeJS.Timeout | null>(null);

  // Map & Route Coordinates
  const [routeCoords, setRouteCoords] = useState<{ latitude: number; longitude: number }[]>([]);
  const [currentLocation, setCurrentLocation] = useState<{ latitude: number; longitude: number } | null>(null);
  const watchSubscriptionRef = useRef<Location.LocationSubscription | null>(null);
  const mapRef = useRef<MapView | null>(null);

  useEffect(() => {
    const getUserId = async () => {
      const id = await AsyncStorage.getItem('userId');
      setUserId(id);
    };
    getUserId();

    return () => {
      if (timerRef.current) clearInterval(timerRef.current);
      if (watchSubscriptionRef.current) watchSubscriptionRef.current.remove();
    };
  }, []);

  const activityDictionary = [
    { name: 'lari', cpm: 11.4 },
    { name: 'jogging', cpm: 8.5 },
    { name: 'jalan kaki', cpm: 4.0 },
    { name: 'bersepeda', cpm: 8.0 },
    { name: 'berenang', cpm: 9.0 },
    { name: 'angkat beban', cpm: 6.0 },
    { name: 'gym', cpm: 6.0 },
    { name: 'yoga', cpm: 3.5 },
    { name: 'senam', cpm: 6.5 },
    { name: 'futsal', cpm: 10.0 },
    { name: 'basket', cpm: 9.0 }
  ];

  const handleDurationChange = (val: string) => {
    const text = val.replace(/[^0-9]/g, '');
    setDuration(text);

    if (text) {
      const mins = parseInt(text);
      const match = activityDictionary.find(a => activityName.toLowerCase().includes(a.name));
      if (match) setCaloriesBurned(Math.round(match.cpm * mins).toString());
    } else {
      setCaloriesBurned('');
    }
  };

  const handleNameChange = (val: string) => {
    setActivityName(val);
    if (duration) {
      const match = activityDictionary.find(a => val.toLowerCase().includes(a.name));
      if (match) setCaloriesBurned(Math.round(match.cpm * parseInt(duration)).toString());
    }
  };

  const initTrackingMap = async () => {
    let { status } = await Location.requestForegroundPermissionsAsync();
    if (status !== 'granted') return;

    // Setup initial map location even before pressing Start
    const currentLoc = await Location.getCurrentPositionAsync({ accuracy: Location.Accuracy.Balanced });
    setCurrentLocation({
      latitude: currentLoc.coords.latitude,
      longitude: currentLoc.coords.longitude
    });
  };

  const startLiveTracking = async () => {
    // STRAVA MODE: Tidak perlu isi form, langsung kita berikan default nilai lari.
    if (!activityName) {
      setActivityName('Lari Santai');
    }

    let { status } = await Location.requestForegroundPermissionsAsync();
    if (status !== 'granted') {
      Alert.alert('Akses Ditolak', 'Izin lokasi dibutuhkan untuk menampilkan rute MAPS langsung.');
      return;
    }

    setIsTracking(true);
    setSecondsElapsed(0);
    setRouteCoords([]); // Reset route

    if (timerRef.current) clearInterval(timerRef.current);
    timerRef.current = setInterval(() => {
      setSecondsElapsed((prev) => prev + 1);
    }, 1000);

    // Watch GPS Route Live
    const sub = await Location.watchPositionAsync(
      {
        accuracy: Location.Accuracy.BestForNavigation,
        timeInterval: 2000,   // update every 2 seconds
        distanceInterval: 1,  // update every 1 meters
      },
      (loc) => {
        const newCoord = { latitude: loc.coords.latitude, longitude: loc.coords.longitude };
        setCurrentLocation(newCoord);
        setRouteCoords((prev) => {
          const updated = [...prev, newCoord];
          // Center map on new coordinate automatically
          if (mapRef.current) {
            mapRef.current.animateCamera({ center: newCoord, zoom: 17 });
          }
          return updated;
        });
      }
    );

    watchSubscriptionRef.current = sub;
  };

  const stopLiveTracking = async () => {
    if (timerRef.current) clearInterval(timerRef.current);
    if (watchSubscriptionRef.current) {
      watchSubscriptionRef.current.remove();
      watchSubscriptionRef.current = null;
    }

    setIsTracking(false);
    setLoading(true);

    try {
      let locString = '';
      if (currentLocation) {
        locString = `${currentLocation.latitude.toFixed(4)}, ${currentLocation.longitude.toFixed(4)}`;
        try {
          const reverse = await Location.reverseGeocodeAsync(currentLocation);
          if (reverse && reverse.length > 0) {
            locString = reverse[0].city || reverse[0].district || reverse[0].region || locString;
          }
        } catch (e) { }
      }

      setLocationName(locString);
      const totalMins = Math.max(1, Math.ceil(secondsElapsed / 60));
      setDuration(totalMins.toString());

      const currentActivity = activityName || 'Lari Santai';
      const match = activityDictionary.find(a => currentActivity.toLowerCase().includes(a.name));
      const cpm = match ? match.cpm : 9.0;
      setCaloriesBurned(Math.round(cpm * totalMins).toString());

      // Biarkan di halaman live tracker untuk melihat rute
      Alert.alert('Tracking Selesai', `Oke, kamu sedang berada di ${locString || "Area Tidak Diketahui"}. Rute pergerakanmu telah sukses tergambar di peta atas! Klik simpan ya.`);
    } catch (e) {
      Alert.alert('GPS Error', 'Tidak dapat mengambil data lokasi saat ini.');
      setTabMode('manual');
    } finally {
      setLoading(false);
    }
  };

  const formatTime = (totalSeconds: number) => {
    const m = Math.floor(totalSeconds / 60).toString().padStart(2, '0');
    const s = (totalSeconds % 60).toString().padStart(2, '0');
    return `${m}:${s}`;
  };

  const addActivity = useMutation(api.activities.addActivity);

  const handleSave = async () => {
    const finalActivity = activityName || 'Lari Santai';
    const finalDuration = duration || '1';
    const finalCalories = caloriesBurned || '10';

    if (!userId) return;

    setLoading(true);
    try {
      await addActivity({
        userId: userId as any,
        activityName: finalActivity,
        duration: parseInt(finalDuration),
        caloriesBurned: parseInt(finalCalories),
        location: locationName || undefined,
        routeCoords: routeCoords.length > 0 ? routeCoords : undefined
      });

      Alert.alert('Berhasil', 'Aktivitas olahragamu telah dicatat! Teruskan semangat sehatmu 🚀', [
        { text: 'OK', onPress: () => router.replace('/(tabs)') }
      ]);
    } catch (error) {
      Alert.alert('Error', 'Gagal menyimpan');
    } finally {
      setLoading(false);
    }
  };

  return (
    <KeyboardAvoidingView behavior={Platform.OS === 'ios' ? 'padding' : 'height'} style={styles.container}>
      <Stack.Screen options={{
        title: 'Olahraga',
        headerStyle: { backgroundColor: '#064E3B' },
        headerTintColor: '#fff'
      }} />

      <ScrollView contentContainerStyle={styles.scrollContent} showsVerticalScrollIndicator={false} scrollEnabled={true}>
        <View style={styles.header}>
          <Text style={styles.title}>Bakar Kalorimu! 🔥</Text>
          <Text style={styles.subtitle}>Catat rekor olahraga dan rute trek lari terbaikmu hari ini.</Text>
        </View>

        {/* Tab Header Selector */}
        <View style={styles.tabContainer}>
          <TouchableOpacity
            style={[styles.tabButton, tabMode === 'manual' && styles.tabButtonActive]}
            onPress={() => setTabMode('manual')}
          >
            <Text style={[styles.tabText, tabMode === 'manual' && styles.tabTextActive]}>Manual Log</Text>
          </TouchableOpacity>
          <TouchableOpacity
            style={[styles.tabButton, tabMode === 'live' && styles.tabButtonActive]}
            onPress={() => {
              setTabMode('live');
              initTrackingMap(); // Initialize map when entering live mode
            }}
          >
            <Text style={[styles.tabText, tabMode === 'live' && styles.tabTextActive]}>Live Route 🗺️</Text>
          </TouchableOpacity>
        </View>

        {/* --- MANUAL MODE FORM --- */}
        {tabMode === 'manual' && (
          <View style={styles.form}>
            <View style={styles.inputGroup}>
              <Text style={styles.label}>Nama Olahraga / Aktivitas</Text>
              <View style={styles.inputContainer}>
                <Ionicons name="fitness-outline" size={20} color="#10B981" style={styles.icon} />
                <TextInput
                  style={styles.input}
                  placeholder="Misal: Lari Pagi, Yoga..."
                  value={activityName}
                  onChangeText={handleNameChange}
                />
              </View>
            </View>

            <View style={styles.row}>
              <View style={[styles.inputGroup, { flex: 1, marginRight: 15 }]}>
                <Text style={styles.label}>Durasi (Menit)</Text>
                <View style={styles.inputContainer}>
                  <Ionicons name="time-outline" size={20} color="#10B981" style={styles.icon} />
                  <TextInput
                    style={styles.input}
                    placeholder="30"
                    value={duration}
                    onChangeText={handleDurationChange}
                    keyboardType="numeric"
                  />
                </View>
              </View>

              <View style={[styles.inputGroup, { flex: 1 }]}>
                <Text style={styles.label}>Estimasi Kalori</Text>
                <View style={styles.inputContainer}>
                  <Ionicons name="flame-outline" size={20} color="#EF4444" style={styles.icon} />
                  <TextInput
                    style={styles.input}
                    placeholder="250"
                    value={caloriesBurned}
                    onChangeText={setCaloriesBurned}
                    keyboardType="numeric"
                  />
                </View>
              </View>
            </View>

            {locationName ? (
              <View style={styles.locationBox}>
                <Ionicons name="location" size={20} color="#EF4444" />
                <Text style={styles.locationText}>Rute Terekam di: <Text style={{ fontWeight: 'bold' }}>{locationName}</Text></Text>
              </View>
            ) : null}

            <TouchableOpacity style={styles.saveButton} onPress={handleSave} disabled={loading}>
              <LinearGradient colors={['#10B981', '#059669']} style={styles.buttonGradient}>
                <Text style={styles.saveButtonText}>{loading ? 'Menyimpan...' : 'Simpan Aktivitas'}</Text>
              </LinearGradient>
            </TouchableOpacity>
          </View>
        )}

        {/* --- LIVE GPS TRACKING MAP MODE --- */}
        {tabMode === 'live' && (
          <View style={styles.liveTrackingContainer}>

            {/* Map Render Overlay */}
            <View style={styles.mapWrap}>
              {(currentLocation || isTracking) ? (
                <MapView
                  ref={mapRef}
                  style={styles.mapArea}
                  showsUserLocation={true}
                  showsCompass={true}
                  initialRegion={{
                    latitude: currentLocation?.latitude || -6.200000,
                    longitude: currentLocation?.longitude || 106.816666,
                    latitudeDelta: 0.005,
                    longitudeDelta: 0.005,
                  }}
                >
                  {/* Menggambar garis rute langkah demi langkah secara Live */}
                  {routeCoords.length > 0 && (
                    <Polyline
                      coordinates={routeCoords}
                      strokeColor="#10B981" // Hijau cerah
                      strokeWidth={6}
                      lineCap="round"
                      lineJoin="round"
                    />
                  )}
                  {/* Memasang pin di posisi terkini jika merekam rute */}
                  {currentLocation && routeCoords.length > 0 && (
                    <Marker coordinate={currentLocation}>
                      <View style={styles.markerCircle}>
                        <Ionicons name="walk" size={16} color="#fff" />
                      </View>
                    </Marker>
                  )}
                </MapView>
              ) : (
                <View style={styles.mapPlaceholder}>
                  <ActivityIndicator size="large" color="#10B981" />
                  <Text style={{ color: '#6B7280', marginTop: 10 }}>Mencari Sinyal GPS...</Text>
                </View>
              )}
            </View>

            <View style={styles.hudOverlay}>
              <Text style={styles.hudTitle}>{isTracking ? 'MEREKAM RUTE' : 'SIAP MEMULAI'}</Text>
              <Text style={styles.timerText}>{formatTime(secondsElapsed)}</Text>
            </View>

            {!isTracking && routeCoords.length === 0 && (
              <TouchableOpacity style={[styles.saveButton, { backgroundColor: '#10B981', width: '100%' }]} onPress={startLiveTracking}>
                <Text style={styles.saveButtonText}>Mulai Tread Track 🏁</Text>
              </TouchableOpacity>
            )}

            {isTracking && (
              <TouchableOpacity style={[styles.saveButton, { backgroundColor: '#EF4444', width: '100%' }]} onPress={stopLiveTracking} disabled={loading}>
                <Text style={styles.saveButtonText}>{loading ? 'Memproses GPS...' : 'Hentikan Berlari 🛑'}</Text>
              </TouchableOpacity>
            )}

            {!isTracking && routeCoords.length > 0 && (
              <View style={{ width: '100%', marginTop: 5 }}>
                <TouchableOpacity style={[styles.saveButton, { backgroundColor: '#10B981', width: '100%' }]} onPress={handleSave} disabled={loading}>
                  <Text style={styles.saveButtonText}>{loading ? 'Menyimpan...' : 'Simpan Log & Rute Ini 🏆'}</Text>
                </TouchableOpacity>
                <TouchableOpacity style={[styles.saveButton, { backgroundColor: '#F3F4F6', width: '100%', borderWidth: 1, borderColor: '#D1D5DB', marginTop: 10, height: 50 }]} onPress={() => { setRouteCoords([]); setSecondsElapsed(0); }} disabled={loading}>
                  <Text style={[styles.saveButtonText, { color: '#374151', fontSize: 16 }]}>Ulangi / Buang Rute</Text>
                </TouchableOpacity>
              </View>
            )}

          </View>
        )}

      </ScrollView>
    </KeyboardAvoidingView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#F9FAFB' },
  scrollContent: { padding: 24, paddingBottom: 60 },
  header: { marginBottom: 20 },
  title: { fontSize: 24, fontWeight: 'bold', color: '#111827' },
  subtitle: { fontSize: 13, color: '#6B7280', marginTop: 5, lineHeight: 20 },

  // Tabs
  tabContainer: { flexDirection: 'row', backgroundColor: '#E5E7EB', borderRadius: 12, padding: 4, marginBottom: 25 },
  tabButton: { flex: 1, paddingVertical: 12, alignItems: 'center', borderRadius: 10 },
  tabButtonActive: { backgroundColor: '#fff', shadowColor: '#000', shadowOffset: { width: 0, height: 2 }, shadowOpacity: 0.1, shadowRadius: 4, elevation: 2 },
  tabText: { fontSize: 14, fontWeight: '600', color: '#6B7280' },
  tabTextActive: { color: '#064E3B' },

  form: { gap: 15 },
  inputGroup: { marginBottom: 5 },
  label: { fontSize: 14, fontWeight: '600', color: '#374151', marginBottom: 8 },
  inputContainer: { flexDirection: 'row', alignItems: 'center', backgroundColor: '#fff', borderRadius: 15, paddingHorizontal: 15, height: 58, borderWidth: 1, borderColor: '#E5E7EB' },
  icon: { marginRight: 10 },
  input: { flex: 1, fontSize: 16, color: '#111827' },
  row: { flexDirection: 'row' },

  locationBox: { flexDirection: 'row', alignItems: 'center', backgroundColor: '#ECFDF5', padding: 12, borderRadius: 10, marginTop: 5 },
  locationText: { marginLeft: 8, fontSize: 13, color: '#065F46' },

  saveButton: { height: 60, borderRadius: 18, overflow: 'hidden', marginTop: 15, elevation: 4, alignItems: 'center', justifyContent: 'center' },
  buttonGradient: { flex: 1, width: '100%', justifyContent: 'center', alignItems: 'center' },
  saveButtonText: { color: '#fff', fontSize: 18, fontWeight: 'bold' },

  // Map Tracker Customization
  liveTrackingContainer: { alignItems: 'center', paddingBottom: 20 },
  mapWrap: { width: '100%', height: 320, borderRadius: 20, overflow: 'hidden', marginBottom: 20, backgroundColor: '#E5E7EB', elevation: 8, borderWidth: 3, borderColor: '#fff' },
  mapArea: { width: '100%', height: '100%' },
  mapPlaceholder: { width: '100%', height: '100%', justifyContent: 'center', alignItems: 'center', backgroundColor: '#F3F4F6' },

  hudOverlay: { alignItems: 'center', backgroundColor: '#fff', paddingHorizontal: 40, paddingVertical: 15, borderRadius: 20, elevation: 5, marginBottom: 15, borderWidth: 2, borderColor: '#10B981' },
  hudTitle: { fontSize: 12, color: '#059669', fontWeight: 'bold', letterSpacing: 2 },
  timerText: { fontSize: 50, fontWeight: '900', color: '#111827', marginTop: 5 },

  markerCircle: { backgroundColor: '#10B981', padding: 6, borderRadius: 20, borderWidth: 2, borderColor: '#fff', elevation: 5 }
});
