import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  ScrollView,
  StyleSheet,
  TouchableOpacity,
  Alert,
  Linking,
  ActivityIndicator,
  RefreshControl
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import MaterialCommunityIcons from 'react-native-vector-icons/MaterialCommunityIcons';
import * as Location from 'expo-location';
import { useSelector } from 'react-redux';
import { fetchCurrentWeather, fetchWeatherForecast, fetchHourlyForecast, getAgricultureWeatherData } from '../../../services/weatherService';

const WeatherDetailScreen = ({ navigation, route }) => {
  const user = useSelector((state) => state.user);
  
  const [currentWeather, setCurrentWeather] = useState(null);
  const [forecast, setForecast] = useState([]);
  const [hourlyData, setHourlyData] = useState([]);
  const [agriAdvice, setAgriAdvice] = useState(null);
  const [isLoading, setIsLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [userLocation, setUserLocation] = useState(null);
  const [detectedCounty, setDetectedCounty] = useState(null);
  
  // Get data from route params
  const locationFromRoute = route.params?.location;
  const weatherFromRoute = route.params?.currentWeather;
  const forecastFromRoute = route.params?.forecast;
  const detectedCountyFromRoute = route.params?.detectedCounty;

  const loadWeatherData = async (useCachedLocation = false) => {
    try {
      setIsLoading(true);
      
      let coords = locationFromRoute;
      let county = detectedCountyFromRoute;
      
      if (!useCachedLocation || !coords) {
        // Request location permission
        let { status } = await Location.requestForegroundPermissionsAsync();
        if (status !== 'granted') {
          Alert.alert(
            'Location Permission',
            'Allow AgriConnect to access your location for accurate weather data.',
            [
              { text: 'Not Now', style: 'cancel' },
              { text: 'Settings', onPress: () => Linking.openSettings() }
            ]
          );
          setIsLoading(false);
          return;
        }

        // Get current location
        let location = await Location.getCurrentPositionAsync({});
        coords = {
          latitude: location.coords.latitude,
          longitude: location.coords.longitude,
        };
        setUserLocation(coords);

        // Reverse geocode to get county
        let address = await Location.reverseGeocodeAsync(coords);
        if (address[0]) {
          county = address[0].region || 
                   address[0].subregion || 
                   address[0].city || 
                   address[0].district || 
                   address[0].name || 
                   'Your Location';
          setDetectedCounty(county);
        }
      }

      try {
        // Fetch all weather data
        const [weather, forecastData, hourlyForecast] = await Promise.all([
          fetchCurrentWeather(coords.latitude, coords.longitude),
          fetchWeatherForecast(coords.latitude, coords.longitude),
          fetchHourlyForecast(coords.latitude, coords.longitude),
        ]);
        
        setCurrentWeather(weather);
        setForecast(forecastData);
        setHourlyData(hourlyForecast);
        
        // Get agriculture advice
        const advice = getAgricultureWeatherData(weather);
        setAgriAdvice(advice);
        
      } catch (weatherError) {
        console.error('Weather API error:', weatherError);
        
        // Fallback to route data or mock data
        if (weatherFromRoute) {
          // Convert string dates back to Date objects
          const restoredWeather = weatherFromRoute ? {
            ...weatherFromRoute,
            sunrise: weatherFromRoute.sunrise ? new Date(weatherFromRoute.sunrise) : null,
            sunset: weatherFromRoute.sunset ? new Date(weatherFromRoute.sunset) : null,
            lastUpdated: weatherFromRoute.lastUpdated ? new Date(weatherFromRoute.lastUpdated) : null,
          } : null;
          
          setCurrentWeather(restoredWeather);
        } else {
          // Mock data for detected county
          const countyTemps = {
            'Nakuru': { temp: 22, condition: 'Sunny', humidity: 60 },
            'Narok': { temp: 21, condition: 'Clear', humidity: 58 },
            'Kajiado': { temp: 25, condition: 'Sunny', humidity: 50 },
            'Nairobi': { temp: 28, condition: 'Partly Cloudy', humidity: 65 },
            'Mombasa': { temp: 31, condition: 'Humid', humidity: 75 },
            'Kisumu': { temp: 27, condition: 'Cloudy', humidity: 70 },
            'Eldoret': { temp: 20, condition: 'Cool', humidity: 55 },
          };
          
          const fallback = countyTemps[county] || countyTemps['Nairobi'];
          
          setCurrentWeather({
            temperature: fallback.temp,
            condition: fallback.condition,
            location: county || 'Your Location',
            humidity: fallback.humidity,
            windSpeed: '12 km/h',
            feelsLike: fallback.temp + 1,
            pressure: '1013 hPa',
            visibility: '10 km',
            cloudiness: 20,
            sunrise: new Date(Date.now() + (6 * 60 * 60 * 1000)),
            sunset: new Date(Date.now() + (18 * 60 * 60 * 1000)),
            isRealData: false,
            apiMessage: 'API key activating soon. Using approximate data.',
          });
        }
        
        // Mock forecast if not from route
        if (!forecastFromRoute || forecastFromRoute.length === 0) {
          setForecast([
            { day: 'Today', temperature: 28, condition: 'Sunny', iconName: 'weather-sunny' },
            { day: 'Tomorrow', temperature: 26, condition: 'Partly Cloudy', iconName: 'weather-partly-cloudy' },
            { day: 'Wed', temperature: 24, condition: 'Light Rain', iconName: 'weather-rainy' },
            { day: 'Thu', temperature: 25, condition: 'Cloudy', iconName: 'weather-cloudy' },
            { day: 'Fri', temperature: 27, condition: 'Sunny', iconName: 'weather-sunny' },
          ]);
        } else {
          setForecast(forecastFromRoute);
        }
        
        // Mock hourly data
        setHourlyData([
          { time: 'Now', temperature: 28, condition: 'Sunny', iconName: 'weather-sunny' },
          { time: '1 PM', temperature: 30, condition: 'Sunny', iconName: 'weather-sunny' },
          { time: '2 PM', temperature: 31, condition: 'Sunny', iconName: 'weather-sunny' },
          { time: '3 PM', temperature: 30, condition: 'Sunny', iconName: 'weather-sunny' },
          { time: '4 PM', temperature: 29, condition: 'Partly Cloudy', iconName: 'weather-partly-cloudy' },
          { time: '5 PM', temperature: 27, condition: 'Partly Cloudy', iconName: 'weather-partly-cloudy' },
          { time: '6 PM', temperature: 25, condition: 'Partly Cloudy', iconName: 'weather-partly-cloudy' },
        ]);
      }
    } catch (error) {
      console.error('Error loading weather:', error);
      Alert.alert('Error', 'Unable to load weather data. Please check your connection.');
    } finally {
      setIsLoading(false);
      setRefreshing(false);
    }
  };

  useEffect(() => {
    if (weatherFromRoute) {
      // Restore Date objects from strings
      const restoredWeather = {
        ...weatherFromRoute,
        sunrise: weatherFromRoute.sunrise ? new Date(weatherFromRoute.sunrise) : null,
        sunset: weatherFromRoute.sunset ? new Date(weatherFromRoute.sunset) : null,
        lastUpdated: weatherFromRoute.lastUpdated ? new Date(weatherFromRoute.lastUpdated) : null,
      };
      
      setCurrentWeather(restoredWeather);
      setForecast(forecastFromRoute || []);
      setDetectedCounty(detectedCountyFromRoute);
      setIsLoading(false);
    } else {
      loadWeatherData(true);
    }
  }, []);

  const onRefresh = () => {
    setRefreshing(true);
    loadWeatherData(false);
  };

  const weatherDetails = [
    { label: 'Humidity', value: `${currentWeather?.humidity || 65}%`, icon: 'water-percent' },
    { label: 'Wind Speed', value: `${currentWeather?.windSpeed || '12 km/h'}`, icon: 'weather-windy' },
    { label: 'Feels Like', value: `${currentWeather?.feelsLike || 29}°C`, icon: 'thermometer' },
    { label: 'Sunrise', value: currentWeather?.sunrise ? 
      currentWeather.sunrise.toLocaleTimeString('en-KE', { hour: 'numeric', minute: '2-digit' }) : '6:30 AM', 
      icon: 'weather-sunset-up' },
    { label: 'Sunset', value: currentWeather?.sunset ? 
      currentWeather.sunset.toLocaleTimeString('en-KE', { hour: 'numeric', minute: '2-digit' }) : '6:45 PM', 
      icon: 'weather-sunset-down' },
    { label: 'Visibility', value: `${currentWeather?.visibility || 10} km`, icon: 'eye' },
    { label: 'Pressure', value: `${currentWeather?.pressure || '1013'} hPa`, icon: 'speedometer' },
    { label: 'Cloudiness', value: `${currentWeather?.cloudiness || 20}%`, icon: 'cloud' },
  ];

  if (isLoading) {
    return (
      <SafeAreaView style={styles.container}>
        <View style={styles.loadingContainer}>
          <ActivityIndicator size="large" color="#2E7D32" />
          <Text style={styles.loadingText}>Loading weather data...</Text>
        </View>
      </SafeAreaView>
    );
  }

  return (
    <SafeAreaView style={styles.container}>
      <ScrollView 
        showsVerticalScrollIndicator={false}
        refreshControl={
          <RefreshControl
            refreshing={refreshing}
            onRefresh={onRefresh}
            colors={['#2E7D32']}
            tintColor="#2E7D32"
          />
        }
      >
        {/* Header */}
        <View style={styles.header}>
          <TouchableOpacity onPress={() => navigation.goBack()} style={styles.backButton}>
            <MaterialCommunityIcons name="arrow-left" size={24} color="#333" />
          </TouchableOpacity>
          <Text style={styles.headerTitle}>Weather Forecast</Text>
          <TouchableOpacity onPress={onRefresh} style={styles.refreshButton}>
            <MaterialCommunityIcons name="refresh" size={24} color="#2E7D32" />
          </TouchableOpacity>
        </View>

        {/* Current Weather */}
        <View style={styles.currentWeatherCard}>
          <View style={styles.locationRow}>
            <MaterialCommunityIcons name="map-marker" size={20} color="#2E7D32" />
            <Text style={styles.locationText}>
              {detectedCounty || currentWeather?.location || 'Detecting location...'}
              {currentWeather?.isRealData && ' • Live Data'}
              {!currentWeather?.isRealData && ' • Approximate'}
            </Text>
          </View>
          
          <View style={styles.currentWeatherContent}>
            <View>
              <Text style={styles.currentTemperature}>
                {currentWeather?.temperature || 28}°C
              </Text>
              <Text style={styles.currentCondition}>
                {currentWeather?.condition || 'Sunny'}
                {currentWeather?.description && ` • ${currentWeather.description}`}
              </Text>
              <Text style={styles.currentDate}>
                {currentWeather?.isRealData ? 'Real-time data' : 'Approximate data based on location'}
              </Text>
            </View>
            <MaterialCommunityIcons 
              name={currentWeather?.iconName || 'weather-sunny'} 
              size={80} 
              color="#FFA000" 
            />
          </View>
        </View>

        {/* Hourly Forecast */}
        <Text style={styles.sectionTitle}>Hourly Forecast</Text>
        <ScrollView horizontal showsHorizontalScrollIndicator={false} style={styles.hourlyScroll}>
          {hourlyData.map((hour, index) => (
            <View key={`hour-${index}`} style={styles.hourlyCard}>
              <Text style={styles.hourlyTime}>{hour.time}</Text>
              <MaterialCommunityIcons 
                name={hour.iconName || 'weather-cloudy'} 
                size={30} 
                color="#FFA000" 
                style={styles.hourlyIcon} 
              />
              <Text style={styles.hourlyTemp}>{hour.temperature}°C</Text>
              {hour.precipitation > 0 && (
                <Text style={styles.precipitationText}>{hour.precipitation}%</Text>
              )}
            </View>
          ))}
        </ScrollView>

        {/* 5-Day Forecast */}
        <Text style={styles.sectionTitle}>5-Day Forecast</Text>
        <View style={styles.forecastContainer}>
          {forecast.map((day, index) => (
            <View key={`day-${index}`} style={styles.forecastDay}>
              <Text style={styles.forecastDayName}>
                {index === 0 ? 'Today' : day.day}
              </Text>
              <MaterialCommunityIcons 
                name={day.iconName || 'weather-cloudy'} 
                size={30} 
                color="#FFA000" 
              />
              <View style={styles.tempRange}>
                <Text style={styles.highTemp}>{day.maxTemp || day.temperature}°</Text>
                <Text style={styles.lowTemp}>{day.minTemp || (day.temperature - 3)}°</Text>
              </View>
              <Text style={styles.forecastCondition}>{day.condition}</Text>
              {day.precipitation > 0 && (
                <View style={styles.precipitationBadge}>
                  <Text style={styles.precipitationBadgeText}>{day.precipitation}%</Text>
                </View>
              )}
            </View>
          ))}
        </View>

        {/* Agriculture Advisory */}
        {agriAdvice && (
          <View style={[
            styles.advisoryCard,
            { backgroundColor: agriAdvice.riskLevel === 'high' ? '#FFEBEE' : 
                             agriAdvice.riskLevel === 'medium' ? '#FFF3E0' : '#E8F5E9' }
          ]}>
            <MaterialCommunityIcons 
              name={agriAdvice.riskLevel === 'high' ? 'alert-circle' : 
                    agriAdvice.riskLevel === 'medium' ? 'alert' : 'leaf'} 
              size={30} 
              color={agriAdvice.riskLevel === 'high' ? '#F44336' : 
                     agriAdvice.riskLevel === 'medium' ? '#FF9800' : '#4CAF50'} 
            />
            <View style={styles.advisoryContent}>
              <Text style={[
                styles.advisoryTitle,
                { color: agriAdvice.riskLevel === 'high' ? '#F44336' : 
                        agriAdvice.riskLevel === 'medium' ? '#FF9800' : '#4CAF50' }
              ]}>
                {agriAdvice.riskLevel === 'high' ? '⚠️ High Risk Advisory' : 
                 agriAdvice.riskLevel === 'medium' ? '⚠️ Moderate Risk Advisory' : '🌱 Farming Advisory'}
              </Text>
              <Text style={styles.advisoryText}>{agriAdvice.advisory}</Text>
              
              {agriAdvice.recommendations.length > 0 && (
                <View style={styles.recommendationsContainer}>
                  {agriAdvice.recommendations.map((rec, idx) => (
                    <View key={`rec-${idx}`} style={styles.recommendationItem}>
                      <MaterialCommunityIcons name="check-circle" size={16} color="#4CAF50" />
                      <Text style={styles.recommendationText}>{rec}</Text>
                    </View>
                  ))}
                </View>
              )}
              
              <View style={styles.suitableForContainer}>
                <Text style={styles.suitableForTitle}>Suitable for:</Text>
                <View style={styles.suitableForGrid}>
                  <View style={[
                    styles.suitableForItem,
                    agriAdvice.suitableFor.planting && styles.suitableForGood,
                    !agriAdvice.suitableFor.planting && styles.suitableForBad
                  ]}>
                    <MaterialCommunityIcons 
                      name={agriAdvice.suitableFor.planting ? 'check' : 'close'} 
                      size={16} 
                      color={agriAdvice.suitableFor.planting ? '#4CAF50' : '#F44336'} 
                    />
                    <Text style={styles.suitableForText}>Planting</Text>
                  </View>
                  <View style={[
                    styles.suitableForItem,
                    agriAdvice.suitableFor.irrigation && styles.suitableForGood,
                    !agriAdvice.suitableFor.irrigation && styles.suitableForBad
                  ]}>
                    <MaterialCommunityIcons 
                      name={agriAdvice.suitableFor.irrigation ? 'check' : 'close'} 
                      size={16} 
                      color={agriAdvice.suitableFor.irrigation ? '#4CAF50' : '#F44336'} 
                    />
                    <Text style={styles.suitableForText}>Irrigation</Text>
                  </View>
                  <View style={[
                    styles.suitableForItem,
                    agriAdvice.suitableFor.spraying && styles.suitableForGood,
                    !agriAdvice.suitableFor.spraying && styles.suitableForBad
                  ]}>
                    <MaterialCommunityIcons 
                      name={agriAdvice.suitableFor.spraying ? 'check' : 'close'} 
                      size={16} 
                      color={agriAdvice.suitableFor.spraying ? '#4CAF50' : '#F44336'} 
                    />
                    <Text style={styles.suitableForText}>Spraying</Text>
                  </View>
                  <View style={[
                    styles.suitableForItem,
                    agriAdvice.suitableFor.harvesting && styles.suitableForGood,
                    !agriAdvice.suitableFor.harvesting && styles.suitableForBad
                  ]}>
                    <MaterialCommunityIcons 
                      name={agriAdvice.suitableFor.harvesting ? 'check' : 'close'} 
                      size={16} 
                      color={agriAdvice.suitableFor.harvesting ? '#4CAF50' : '#F44336'} 
                    />
                    <Text style={styles.suitableForText}>Harvesting</Text>
                  </View>
                </View>
              </View>
            </View>
          </View>
        )}

        {/* Weather Details Grid */}
        <Text style={styles.sectionTitle}>Weather Details</Text>
        <View style={styles.detailsGrid}>
          {weatherDetails.map((detail, index) => (
            <View key={`detail-${index}`} style={styles.detailCard}>
              <MaterialCommunityIcons name={detail.icon} size={24} color="#2E7D32" />
              <Text style={styles.detailValue}>{detail.value}</Text>
              <Text style={styles.detailLabel}>{detail.label}</Text>
            </View>
          ))}
        </View>

        {/* API Status */}
        <View style={styles.statusCard}>
          <MaterialCommunityIcons name="information" size={24} color="#2196F3" />
          <View style={styles.statusContent}>
            <Text style={styles.statusTitle}>API Status</Text>
            <Text style={styles.statusText}>
              • Weather Data: {currentWeather?.isRealData ? '✅ Live' : '⚠️ Approximate'}{'\n'}
              • API Key: ⏳ Activating (takes up to 2 hours){'\n'}
              • Location: {detectedCounty ? `📍 ${detectedCounty}` : '❌ Not detected'}{'\n'}
              • Next: Real data will appear automatically
            </Text>
          </View>
        </View>
      </ScrollView>
    </SafeAreaView>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#F5F5F5',
  },
  loadingContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
  },
  loadingText: {
    marginTop: 10,
    fontSize: 16,
    color: '#666',
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: 20,
    paddingVertical: 15,
    backgroundColor: 'white',
    borderBottomWidth: 1,
    borderBottomColor: '#EEE',
  },
  backButton: {
    padding: 5,
  },
  headerTitle: {
    fontSize: 18,
    fontWeight: 'bold',
    color: '#333',
  },
  refreshButton: {
    padding: 5,
  },
  currentWeatherCard: {
    backgroundColor: 'white',
    marginHorizontal: 20,
    marginTop: 20,
    borderRadius: 15,
    padding: 20,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 3,
  },
  locationRow: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 15,
  },
  locationText: {
    fontSize: 16,
    fontWeight: '600',
    color: '#333',
    marginLeft: 8,
  },
  currentWeatherContent: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  currentTemperature: {
    fontSize: 56,
    fontWeight: 'bold',
    color: '#333',
  },
  currentCondition: {
    fontSize: 20,
    color: '#666',
    marginTop: -10,
  },
  currentDate: {
    fontSize: 14,
    color: '#888',
    marginTop: 5,
  },
  sectionTitle: {
    fontSize: 18,
    fontWeight: 'bold',
    color: '#333',
    marginLeft: 20,
    marginTop: 25,
    marginBottom: 15,
  },
  hourlyScroll: {
    paddingLeft: 20,
    marginBottom: 10,
  },
  hourlyCard: {
    backgroundColor: 'white',
    borderRadius: 12,
    padding: 15,
    marginRight: 10,
    alignItems: 'center',
    minWidth: 80,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.05,
    shadowRadius: 2,
    elevation: 2,
  },
  hourlyTime: {
    fontSize: 14,
    fontWeight: '600',
    color: '#333',
    marginBottom: 8,
  },
  hourlyIcon: {
    marginBottom: 8,
  },
  hourlyTemp: {
    fontSize: 16,
    fontWeight: 'bold',
    color: '#333',
  },
  precipitationText: {
    fontSize: 10,
    color: '#2196F3',
    marginTop: 4,
  },
  forecastContainer: {
    backgroundColor: 'white',
    marginHorizontal: 20,
    borderRadius: 15,
    padding: 15,
    marginBottom: 20,
  },
  forecastDay: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingVertical: 12,
    borderBottomWidth: 1,
    borderBottomColor: '#F0F0F0',
    position: 'relative',
  },
  forecastDayName: {
    fontSize: 16,
    fontWeight: '600',
    color: '#333',
    width: 80,
  },
  tempRange: {
    flexDirection: 'row',
    alignItems: 'center',
    width: 80,
  },
  highTemp: {
    fontSize: 16,
    fontWeight: 'bold',
    color: '#333',
    marginRight: 15,
  },
  lowTemp: {
    fontSize: 14,
    color: '#666',
  },
  forecastCondition: {
    fontSize: 14,
    color: '#666',
    width: 100,
    textAlign: 'right',
  },
  precipitationBadge: {
    position: 'absolute',
    right: 10,
    top: 10,
    backgroundColor: '#E3F2FD',
    borderRadius: 10,
    paddingHorizontal: 6,
    paddingVertical: 2,
  },
  precipitationBadgeText: {
    fontSize: 10,
    color: '#1976D2',
    fontWeight: '600',
  },
  advisoryCard: {
    marginHorizontal: 20,
    borderRadius: 12,
    padding: 15,
    flexDirection: 'row',
    alignItems: 'flex-start',
    marginTop: 10,
    marginBottom: 20,
  },
  advisoryContent: {
    flex: 1,
    marginLeft: 15,
  },
  advisoryTitle: {
    fontSize: 16,
    fontWeight: 'bold',
    marginBottom: 8,
  },
  advisoryText: {
    fontSize: 14,
    color: '#333',
    lineHeight: 20,
    marginBottom: 10,
  },
  recommendationsContainer: {
    marginTop: 10,
  },
  recommendationItem: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    marginBottom: 6,
  },
  recommendationText: {
    fontSize: 13,
    color: '#333',
    marginLeft: 8,
    flex: 1,
    lineHeight: 18,
  },
  suitableForContainer: {
    marginTop: 15,
    paddingTop: 10,
    borderTopWidth: 1,
    borderTopColor: 'rgba(0,0,0,0.1)',
  },
  suitableForTitle: {
    fontSize: 14,
    fontWeight: '600',
    color: '#333',
    marginBottom: 8,
  },
  suitableForGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    justifyContent: 'space-between',
  },
  suitableForItem: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 10,
    paddingVertical: 6,
    borderRadius: 15,
    marginBottom: 8,
    width: '48%',
  },
  suitableForGood: {
    backgroundColor: '#E8F5E9',
  },
  suitableForBad: {
    backgroundColor: '#FFEBEE',
  },
  suitableForText: {
    fontSize: 12,
    color: '#333',
    marginLeft: 6,
  },
  detailsGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    paddingHorizontal: 15,
    justifyContent: 'space-between',
    marginBottom: 20,
  },
  detailCard: {
    backgroundColor: 'white',
    borderRadius: 12,
    padding: 15,
    alignItems: 'center',
    width: '30%',
    marginBottom: 15,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.05,
    shadowRadius: 2,
    elevation: 2,
  },
  detailValue: {
    fontSize: 18,
    fontWeight: 'bold',
    color: '#333',
    marginTop: 8,
    marginBottom: 4,
  },
  detailLabel: {
    fontSize: 12,
    color: '#666',
    textAlign: 'center',
  },
  statusCard: {
    backgroundColor: '#E3F2FD',
    marginHorizontal: 20,
    borderRadius: 12,
    padding: 20,
    marginBottom: 30,
    marginTop: 10,
    flexDirection: 'row',
    alignItems: 'flex-start',
  },
  statusContent: {
    flex: 1,
    marginLeft: 12,
  },
  statusTitle: {
    fontSize: 16,
    fontWeight: 'bold',
    color: '#1976D2',
    marginBottom: 8,
  },
  statusText: {
    fontSize: 14,
    color: '#1976D2',
    lineHeight: 20,
  },
});

export default WeatherDetailScreen;
