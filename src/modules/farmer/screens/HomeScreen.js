import React, { useState, useEffect, useCallback } from 'react';
import {
  View,
  Text,
  ScrollView,
  StyleSheet,
  TouchableOpacity,
  Dimensions,
  Alert,
  Linking,
  RefreshControl
} from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import MaterialCommunityIcons from 'react-native-vector-icons/MaterialCommunityIcons';
import { useDispatch, useSelector } from 'react-redux';
import { formatDate } from '../../../utils/dateFormatter';
import * as Location from 'expo-location';
import { setCounty, updateUser } from '../../../redux/slices/userSlice';
import { fetchCurrentWeather, fetchWeatherForecast, getAgricultureWeatherData } from '../../../services/weatherService';

const { width } = Dimensions.get('window');

const HomeScreen = ({ navigation }) => {
  const dispatch = useDispatch();
  const insets = useSafeAreaInsets();
  
  // Get data from Redux store with safe access
  const user = useSelector((state) => state.user) || {};
  const crops = useSelector((state) => state.crops) || {};
  const marketplace = useSelector((state) => state.marketplace) || {};
  
  // Local state
  const [currentWeather, setCurrentWeather] = useState(null);
  const [weatherForecast, setWeatherForecast] = useState([]);
  const [userLocation, setUserLocation] = useState(null);
  const [detectedCounty, setDetectedCounty] = useState(null);
  const [isLoading, setIsLoading] = useState(false);
  const [isRefreshing, setIsRefreshing] = useState(false);
  const [agriAdvice, setAgriAdvice] = useState(null);
  const [apiError, setApiError] = useState(null);
  
  // Calculate stats with fallbacks
  const myCropsCount = crops?.items?.length || 0;
  const totalCropsValue = crops?.items?.reduce((total, crop) => total + ((crop.price || 0) * (crop.quantity || 0)), 0) || 0;
  const today = formatDate(new Date());
  
  // Get user's real location and weather
  const getRealLocationAndWeather = useCallback(async () => {
    try {
      setIsLoading(true);
      setApiError(null);
      
      let { status } = await Location.requestForegroundPermissionsAsync();
      if (status !== 'granted') {
        Alert.alert(
          'Location Permission',
          'Allow AgriConnect to access your location for accurate weather and market data.',
          [
            { text: 'Not Now', style: 'cancel' },
            { text: 'Settings', onPress: () => Linking.openSettings() }
          ]
        );
        setIsLoading(false);
        return;
      }

      let location = await Location.getCurrentPositionAsync({
        accuracy: Location.Accuracy.Balanced,
      });
      
      const coords = {
        latitude: location.coords.latitude,
        longitude: location.coords.longitude,
      };
      
      setUserLocation(coords);
      
      // Reverse geocode to get county name
      let address = await Location.reverseGeocodeAsync(coords);
      
      if (address[0]) {
        // Try multiple address components to get county
        const county = address[0].region || 
                      address[0].subregion || 
                      address[0].city || 
                      address[0].district || 
                      address[0].name || 
                      'Your Location';
        
        console.log('Detected location:', {
          region: address[0].region,
          subregion: address[0].subregion,
          city: address[0].city,
          district: address[0].district,
          name: address[0].name,
          street: address[0].street,
        });
        
        setDetectedCounty(county);
        dispatch(setCounty(county));
        
        try {
          // Fetch real weather data
          const weatherData = await fetchCurrentWeather(coords.latitude, coords.longitude);
          setCurrentWeather(weatherData);
          
          // Get agriculture-specific advice
          const advice = getAgricultureWeatherData(weatherData);
          setAgriAdvice(advice);
          
          // Fetch forecast
          const forecast = await fetchWeatherForecast(coords.latitude, coords.longitude);
          setWeatherForecast(forecast);
          
        } catch (weatherError) {
          console.error('Weather API error:', weatherError);
          setApiError(weatherError.message);
          
          // Use detected county for fallback weather
          const countyTemps = {
            'Nakuru': { temp: 22, condition: 'Sunny', humidity: 60 },
            'Narok': { temp: 21, condition: 'Clear', humidity: 58 },
            'Kajiado': { temp: 25, condition: 'Sunny', humidity: 50 },
            'Nairobi': { temp: 28, condition: 'Partly Cloudy', humidity: 65 },
            'Mombasa': { temp: 31, condition: 'Humid', humidity: 75 },
            'Kisumu': { temp: 27, condition: 'Cloudy', humidity: 70 },
            'Eldoret': { temp: 20, condition: 'Cool', humidity: 55 },
            'Nyeri': { temp: 21, condition: 'Mild', humidity: 62 },
            'Kiambu': { temp: 23, condition: 'Partly Cloudy', humidity: 63 },
            'Machakos': { temp: 26, condition: 'Sunny', humidity: 55 },
            'Kakamega': { temp: 24, condition: 'Cloudy', humidity: 68 },
            'Bungoma': { temp: 23, condition: 'Cloudy', humidity: 70 },
            'Meru': { temp: 22, condition: 'Mild', humidity: 61 },
            'Thika': { temp: 24, condition: 'Partly Cloudy', humidity: 64 },
            'Kitale': { temp: 21, condition: 'Cool', humidity: 66 },
            'Malindi': { temp: 30, condition: 'Humid', humidity: 78 },
            'Garissa': { temp: 33, condition: 'Hot', humidity: 45 },
            'Isiolo': { temp: 29, condition: 'Hot', humidity: 48 },
            'Lamu': { temp: 29, condition: 'Humid', humidity: 80 },
          };
          
          // Clean up county name for matching
          const cleanCounty = county.toLowerCase().trim();
          let matchedCounty = 'Nairobi'; // Default
          
          // Find matching county
          for (const key in countyTemps) {
            if (cleanCounty.includes(key.toLowerCase())) {
              matchedCounty = key;
              break;
            }
          }
          
          const fallbackWeather = countyTemps[matchedCounty] || countyTemps['Nairobi'];
          
          setCurrentWeather({
            temperature: fallbackWeather.temp,
            condition: fallbackWeather.condition,
            location: county,
            humidity: fallbackWeather.humidity,
            windSpeed: '12 km/h',
            isRealData: false,
            apiError: weatherError.message,
            detectedLocation: county,
          });
          
          console.log('Using fallback weather for:', county, 'matched to:', matchedCounty);
        }
      }
    } catch (error) {
      console.error('Error getting location:', error);
      Alert.alert('Location Error', 'Unable to get your current location.');
      setApiError(error.message);
    } finally {
      setIsLoading(false);
      setIsRefreshing(false);
    }
  }, [dispatch]);
  
  const onRefresh = useCallback(() => {
    setIsRefreshing(true);
    getRealLocationAndWeather();
  }, [getRealLocationAndWeather]);
  
  useEffect(() => {
    getRealLocationAndWeather();
  }, [getRealLocationAndWeather]);
  
  // Kenyan counties with unique IDs - no duplicates
  const countiesData = [
    { id: 'county-1', name: 'Nairobi', temperature: '28°C', condition: 'Sunny' },
    { id: 'county-2', name: 'Mombasa', temperature: '31°C', condition: 'Humid' },
    { id: 'county-3', name: 'Kisumu', temperature: '27°C', condition: 'Partly Cloudy' },
    { id: 'county-4', name: 'Nakuru', temperature: '22°C', condition: 'Sunny' },
    { id: 'county-5', name: 'Eldoret', temperature: '20°C', condition: 'Cool' },
    { id: 'county-6', name: 'Nyeri', temperature: '21°C', condition: 'Mild' },
    { id: 'county-7', name: 'Narok', temperature: '21°C', condition: 'Clear' },
    { id: 'county-8', name: 'Kajiado', temperature: '25°C', condition: 'Sunny' },
  ];
  
  // Market data with unique IDs
  const marketData = [
    { id: 'market-1', crop: 'Maize', price: 'KES 3,200', per: '90kg bag', trend: 'up' },
    { id: 'market-2', crop: 'Wheat', price: 'KES 4,500', per: '90kg bag', trend: 'stable' },
    { id: 'market-3', crop: 'Coffee', price: 'KES 25,000', per: '50kg bag', trend: 'up' },
    { id: 'market-4', crop: 'Tea', price: 'KES 180', per: 'kg', trend: 'stable' },
    { id: 'market-5', crop: 'Avocado', price: 'KES 50', per: 'piece', trend: 'up' },
  ];
  
  const handleViewMyCrops = () => {
    navigation.navigate('My Crops');
  };
  
  const handleViewWeather = () => {
    // Only pass serializable data (convert Dates to strings)
    const serializableWeather = currentWeather ? {
      ...currentWeather,
      sunrise: currentWeather.sunrise ? currentWeather.sunrise.toISOString() : null,
      sunset: currentWeather.sunset ? currentWeather.sunset.toISOString() : null,
      lastUpdated: currentWeather.lastUpdated ? currentWeather.lastUpdated.toISOString() : null,
    } : null;
    
    navigation.navigate('WeatherDetail', {
      currentWeather: serializableWeather,
      forecast: weatherForecast,
      location: userLocation,
      detectedCounty: detectedCounty,
    });
  };
  
  const handleQuickSell = () => {
    navigation.navigate('Sell');
  };
  
  const handleViewMarket = () => {
    navigation.navigate('Marketplace');
  };
  
  const weather = currentWeather || {
    temperature: 28,
    condition: 'Sunny',
    location: detectedCounty || user?.county || 'Detecting...',
    humidity: 65,
    windSpeed: '12 km/h',
    isRealData: false,
  };

  return (
    <View style={[styles.container, { paddingTop: insets.top }]}>
      <ScrollView 
        style={styles.scrollView} 
        showsVerticalScrollIndicator={false}
        refreshControl={
          <RefreshControl
            refreshing={isRefreshing}
            onRefresh={onRefresh}
            colors={['#2E7D32']}
            tintColor="#2E7D32"
          />
        }
      >
        {/* Header */}
        <View style={styles.header}>
          <View>
            <Text style={styles.greeting}>Jambo, {user?.firstName || 'Farmer'}! 👋</Text>
            <Text style={styles.date}>{today}</Text>
            <TouchableOpacity 
              style={styles.locationContainer}
              onPress={getRealLocationAndWeather}
            >
              <MaterialCommunityIcons name="map-marker" size={16} color="#666" />
              <Text style={styles.location}>
                {' '}{detectedCounty || 'Detecting location...'}
                {weather.isRealData && ' (Live)'}
                {isLoading && ' Detecting...'}
              </Text>
              <MaterialCommunityIcons 
                name="refresh" 
                size={14} 
                color="#2E7D32" 
                style={{ marginLeft: 5 }}
              />
            </TouchableOpacity>
          </View>
          <TouchableOpacity 
            style={styles.notificationButton}
            onPress={() => navigation.navigate('Profile')}
          >
            <MaterialCommunityIcons name="account-circle" size={32} color="#2E7D32" />
          </TouchableOpacity>
        </View>

        {/* Location Debug Info - Remove this in production */}
        {detectedCounty && __DEV__ && (
          <View style={styles.debugCard}>
            <Text style={styles.debugText}>📍 Detected: {detectedCounty}</Text>
            <Text style={styles.debugText}>📍 User County in Redux: {user?.county || 'Not set'}</Text>
          </View>
        )}

        {/* API Error Warning */}
        {apiError && (
          <View style={styles.errorCard}>
            <MaterialCommunityIcons name="alert-circle" size={20} color="#F44336" />
            <View style={styles.errorContent}>
              <Text style={styles.errorTitle}>Weather API Error</Text>
              <Text style={styles.errorText}>
                {apiError.includes('API key not configured') 
                  ? 'Add your OpenWeatherMap API key to weatherService.js' 
                  : 'API key activating soon. Using approximate data.'}
              </Text>
            </View>
          </View>
        )}

        {/* Weather Card */}
        <TouchableOpacity style={styles.weatherCard} onPress={handleViewWeather}>
          <View style={styles.weatherHeader}>
            <MaterialCommunityIcons 
              name={weather.iconName || 'weather-sunny'} 
              size={40} 
              color="#FF9800" 
            />
            <View style={styles.weatherInfo}>
              <Text style={styles.weatherTemp}>{weather.temperature}°C</Text>
              <Text style={styles.weatherCondition}>
                {weather.condition}
                {weather.isRealData && ' • Live'}
                {!weather.isRealData && ' • Approximate'}
              </Text>
              <View style={styles.locationContainer}>
                <MaterialCommunityIcons name="map-marker" size={14} color="#666" />
                <Text style={styles.weatherLocation}>
                  {detectedCounty || weather.location}
                  {weather.detectedLocation && ` (${weather.detectedLocation})`}
                </Text>
                {weather.isRealData && (
                  <MaterialCommunityIcons name="check-circle" size={12} color="#4CAF50" style={{ marginLeft: 4 }} />
                )}
              </View>
            </View>
          </View>
          <View style={styles.weatherDetails}>
            <View style={styles.weatherDetailItem}>
              <MaterialCommunityIcons name="water-percent" size={20} color="#2196F3" />
              <Text style={styles.weatherDetailText}>{weather.humidity}% Humidity</Text>
            </View>
            <View style={styles.weatherDetailItem}>
              <MaterialCommunityIcons name="weather-windy" size={20} color="#2196F3" />
              <Text style={styles.weatherDetailText}>{weather.windSpeed}</Text>
            </View>
            {weather.feelsLike && (
              <View style={styles.weatherDetailItem}>
                <MaterialCommunityIcons name="thermometer" size={20} color="#2196F3" />
                <Text style={styles.weatherDetailText}>Feels: {weather.feelsLike}°C</Text>
              </View>
            )}
          </View>
          
          {/* Agriculture Advice */}
          {agriAdvice && (
            <View style={styles.adviceContainer}>
              <MaterialCommunityIcons name="leaf" size={16} color="#2E7D32" />
              <Text style={styles.adviceText}>{agriAdvice.advisory}</Text>
            </View>
          )}
          
          <Text style={styles.viewMoreText}>Tap for detailed forecast →</Text>
        </TouchableOpacity>

        {/* Quick Stats */}
        <View style={styles.statsContainer}>
          <View style={styles.statCard}>
            <MaterialCommunityIcons name="sprout" size={24} color="#2E7D32" />
            <Text style={styles.statNumber}>{myCropsCount}</Text>
            <Text style={styles.statLabel}>My Crops</Text>
            <TouchableOpacity style={styles.statButton} onPress={handleViewMyCrops}>
              <Text style={styles.statButtonText}>View</Text>
            </TouchableOpacity>
          </View>
          
          <View style={styles.statCard}>
            <MaterialCommunityIcons name="cash-multiple" size={24} color="#2E7D32" />
            <Text style={styles.statNumber}>KSh {totalCropsValue.toLocaleString()}</Text>
            <Text style={styles.statLabel}>Total Value</Text>
            <TouchableOpacity style={styles.statButton} onPress={handleQuickSell}>
              <Text style={styles.statButtonText}>Sell</Text>
            </TouchableOpacity>
          </View>
          
          <View style={styles.statCard}>
            <MaterialCommunityIcons name="account-group" size={24} color="#2E7D32" />
            <Text style={styles.statNumber}>{marketplace?.activeBuyers || 89}</Text>
            <Text style={styles.statLabel}>Active Buyers</Text>
            <TouchableOpacity style={styles.statButton} onPress={handleViewMarket}>
              <Text style={styles.statButtonText}>Connect</Text>
            </TouchableOpacity>
          </View>
        </View>

        {/* 5-Day Forecast Preview */}
        {weatherForecast.length > 0 && (
          <View style={styles.section}>
            <View style={styles.sectionHeader}>
              <Text style={styles.sectionTitle}>5-Day Forecast</Text>
              <TouchableOpacity onPress={handleViewWeather}>
                <Text style={styles.seeAllText}>See All →</Text>
              </TouchableOpacity>
            </View>
            <ScrollView horizontal showsHorizontalScrollIndicator={false} style={styles.forecastScroll}>
              {weatherForecast.map((day, index) => (
                <View key={`forecast-${index}`} style={styles.forecastCard}>
                  <Text style={styles.forecastDay}>{index === 0 ? 'Today' : day.day}</Text>
                  <MaterialCommunityIcons name={day.iconName || 'weather-cloudy'} size={30} color="#FF9800" />
                  <Text style={styles.forecastTemp}>{day.temperature}°C</Text>
                  <Text style={styles.forecastCondition}>{day.condition}</Text>
                </View>
              ))}
            </ScrollView>
          </View>
        )}

        {/* Market Prices */}
        <View style={styles.section}>
          <View style={styles.sectionHeader}>
            <Text style={styles.sectionTitle}>Market Prices Today</Text>
            <TouchableOpacity onPress={handleViewMarket}>
              <Text style={styles.seeAllText}>See All →</Text>
            </TouchableOpacity>
          </View>
          <View style={styles.marketList}>
            {marketData.map((item) => (
              <View key={item.id} style={styles.marketItem}>
                <View style={styles.cropIcon}>
                  <MaterialCommunityIcons 
                    name={item.crop === 'Coffee' ? 'coffee' : 
                          item.crop === 'Tea' ? 'cup' : 
                          item.crop === 'Avocado' ? 'fruit-cherries' : 'corn'} 
                    size={20} 
                    color="#8BC34A" 
                  />
                </View>
                <View style={styles.marketInfo}>
                  <Text style={styles.cropName}>{item.crop}</Text>
                  <Text style={styles.cropGrade}>Grade A</Text>
                </View>
                <View style={styles.priceContainer}>
                  <Text style={styles.cropPrice}>{item.price}/{item.per}</Text>
                  <View style={[
                    styles.trendIndicator,
                    { backgroundColor: item.trend === 'up' ? '#E8F5E9' : 
                                    item.trend === 'down' ? '#FFEBEE' : '#F5F5F5' }
                  ]}>
                    <MaterialCommunityIcons 
                      name={item.trend === 'up' ? 'arrow-up' : 
                            item.trend === 'down' ? 'arrow-down' : 'minus'}
                      size={12} 
                      color={item.trend === 'up' ? '#4CAF50' : 
                            item.trend === 'down' ? '#F44336' : '#757575'} 
                    />
                    <Text style={[
                      styles.trendText,
                      { color: item.trend === 'up' ? '#4CAF50' : 
                              item.trend === 'down' ? '#F44336' : '#757575' }
                    ]}>
                      {item.trend}
                    </Text>
                  </View>
                </View>
              </View>
            ))}
          </View>
        </View>

        {/* Weather in Counties */}
        <View style={styles.section}>
          <View style={styles.sectionHeader}>
            <Text style={styles.sectionTitle}>Weather in Counties</Text>
            <TouchableOpacity onPress={handleViewWeather}>
              <Text style={styles.seeAllText}>See All →</Text>
            </TouchableOpacity>
          </View>
          <ScrollView horizontal showsHorizontalScrollIndicator={false} style={styles.countiesScroll}>
            {countiesData.map((county) => (
              <View key={county.id} style={styles.countyCard}>
                <Text style={styles.countyName}>{county.name}</Text>
                <MaterialCommunityIcons 
                  name={county.condition.toLowerCase().includes('sunny') ? 'weather-sunny' :
                        county.condition.toLowerCase().includes('cloud') ? 'weather-partly-cloudy' :
                        county.condition.toLowerCase().includes('humid') ? 'water' : 'weather-cloudy'}
                  size={30} 
                  color="#FF9800" 
                  style={styles.countyIcon}
                />
                <Text style={styles.countyTemp}>{county.temperature}</Text>
                <Text style={styles.countyCondition}>{county.condition}</Text>
              </View>
            ))}
          </ScrollView>
        </View>

        {/* Quick Actions */}
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Quick Actions</Text>
          <View style={styles.quickActions}>
            <TouchableOpacity style={styles.actionButton} onPress={handleQuickSell}>
              <View style={[styles.actionIcon, { backgroundColor: '#E8F5E8' }]}>
                <MaterialCommunityIcons name="plus-circle" size={28} color="#2E7D32" />
              </View>
              <Text style={styles.actionText}>Sell Crop</Text>
            </TouchableOpacity>
            
            <TouchableOpacity style={styles.actionButton} onPress={() => navigation.navigate('M-Pesa')}>
              <View style={[styles.actionIcon, { backgroundColor: '#E3F2FD' }]}>
                <MaterialCommunityIcons name="cash" size={28} color="#1976D2" />
              </View>
              <Text style={styles.actionText}>M-Pesa</Text>
            </TouchableOpacity>
            
            <TouchableOpacity 
              style={styles.actionButton} 
              onPress={() => navigation.navigate('Experts')}
            >
              <View style={[styles.actionIcon, { backgroundColor: '#FFF3E0' }]}>
                <MaterialCommunityIcons name="account-tie" size={28} color="#F57C00" />
              </View>
              <Text style={styles.actionText}>Experts</Text>
            </TouchableOpacity>
            
            <TouchableOpacity 
              style={styles.actionButton} 
              onPress={() => navigation.navigate('CropDoctor')}
            >
              <View style={[styles.actionIcon, { backgroundColor: '#FCE4EC' }]}>
                <MaterialCommunityIcons name="leaf" size={28} color="#C2185B" />
              </View>
              <Text style={styles.actionText}>Crop Doctor</Text>
            </TouchableOpacity>
          </View>
        </View>

        {/* Recent Activity */}
        <View style={styles.section}>
          <View style={styles.sectionHeader}>
            <Text style={styles.sectionTitle}>Recent Activity</Text>
            <TouchableOpacity onPress={handleViewMyCrops}>
              <Text style={styles.seeAllText}>See All →</Text>
            </TouchableOpacity>
          </View>
          <View style={styles.activityList}>
            {(crops?.items || []).slice(0, 2).map((crop, index) => (
              <View key={`crop-${crop.id || index}`} style={styles.activityItem}>
                <View style={styles.activityIcon}>
                  <MaterialCommunityIcons name="check-circle" size={20} color="#4CAF50" />
                </View>
                <View style={styles.activityInfo}>
                  <Text style={styles.activityText}>
                    Listed <Text style={styles.activityBold}>{crop.quantity || 0} kg of {crop.cropName || 'Crop'}</Text>
                  </Text>
                  <Text style={styles.activityTime}>
                    {crop.dateAdded ? `Today at ${new Date(crop.dateAdded).getHours()}:00` : 'Recently'}
                  </Text>
                </View>
                <Text style={styles.activityAmount}>KSh {(crop.price || 0) * (crop.quantity || 0)}</Text>
              </View>
            ))}
            {myCropsCount === 0 && (
              <View style={styles.activityItem}>
                <View style={styles.activityIcon}>
                  <MaterialCommunityIcons name="information" size={20} color="#FF9800" />
                </View>
                <View style={styles.activityInfo}>
                  <Text style={styles.activityText}>No recent activity</Text>
                  <Text style={styles.activityTime}>List your first crop to get started</Text>
                </View>
              </View>
            )}
          </View>
        </View>

        {/* API Status */}
        <View style={styles.statusCard}>
          <MaterialCommunityIcons name="information" size={20} color="#2196F3" />
          <View style={styles.statusContent}>
            <Text style={styles.statusTitle}>Weather API Status</Text>
            <Text style={styles.statusText}>
              • Location: {detectedCounty ? '✅ Detected' : '❌ Not detected'}{'\n'}
              • API Key: ⏳ Activating (takes up to 2 hours){'\n'}
              • Weather: ⚠️ Using approximate data{'\n'}
              • Next: Real data will appear automatically
            </Text>
          </View>
        </View>
      </ScrollView>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#F5F5F5',
  },
  scrollView: {
    flex: 1,
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: 20,
    paddingVertical: 15,
  },
  greeting: {
    fontSize: 24,
    fontWeight: 'bold',
    color: '#333',
  },
  date: {
    fontSize: 14,
    color: '#666',
    marginTop: 4,
  },
  locationContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    marginTop: 2,
  },
  location: {
    fontSize: 14,
    color: '#666',
  },
  notificationButton: {
    padding: 10,
  },
  debugCard: {
    backgroundColor: '#E3F2FD',
    marginHorizontal: 20,
    marginBottom: 10,
    borderRadius: 8,
    padding: 10,
  },
  debugText: {
    fontSize: 12,
    color: '#1976D2',
  },
  errorCard: {
    flexDirection: 'row',
    backgroundColor: '#FFEBEE',
    marginHorizontal: 20,
    marginBottom: 15,
    borderRadius: 10,
    padding: 12,
    alignItems: 'center',
  },
  errorContent: {
    flex: 1,
    marginLeft: 12,
  },
  errorTitle: {
    fontSize: 14,
    fontWeight: 'bold',
    color: '#D32F2F',
    marginBottom: 2,
  },
  errorText: {
    fontSize: 12,
    color: '#D32F2F',
  },
  weatherCard: {
    backgroundColor: '#FFFFFF',
    marginHorizontal: 20,
    borderRadius: 15,
    padding: 20,
    marginBottom: 20,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 3,
  },
  weatherHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 15,
  },
  weatherInfo: {
    marginLeft: 15,
  },
  weatherTemp: {
    fontSize: 36,
    fontWeight: 'bold',
    color: '#333',
  },
  weatherCondition: {
    fontSize: 16,
    color: '#666',
    marginTop: 2,
  },
  weatherLocation: {
    fontSize: 14,
    color: '#888',
    marginTop: 2,
    marginLeft: 2,
  },
  weatherDetails: {
    flexDirection: 'row',
    justifyContent: 'space-around',
    borderTopWidth: 1,
    borderTopColor: '#F0F0F0',
    paddingTop: 15,
    marginBottom: 10,
  },
  weatherDetailItem: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  weatherDetailText: {
    marginLeft: 8,
    fontSize: 14,
    color: '#666',
  },
  adviceContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#E8F5E9',
    padding: 10,
    borderRadius: 8,
    marginTop: 10,
  },
  adviceText: {
    marginLeft: 8,
    fontSize: 12,
    color: '#2E7D32',
    flex: 1,
  },
  viewMoreText: {
    textAlign: 'right',
    color: '#2E7D32',
    fontSize: 12,
    marginTop: 10,
    fontWeight: '500',
  },
  statsContainer: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    paddingHorizontal: 20,
    marginBottom: 20,
  },
  statCard: {
    backgroundColor: '#FFFFFF',
    borderRadius: 12,
    padding: 15,
    alignItems: 'center',
    width: (width - 60) / 3,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.1,
    shadowRadius: 3,
    elevation: 2,
  },
  statNumber: {
    fontSize: 18,
    fontWeight: 'bold',
    color: '#333',
    marginTop: 8,
    marginBottom: 4,
  },
  statLabel: {
    fontSize: 12,
    color: '#666',
    marginBottom: 10,
  },
  statButton: {
    backgroundColor: '#E8F5E8',
    paddingHorizontal: 12,
    paddingVertical: 4,
    borderRadius: 15,
  },
  statButtonText: {
    color: '#2E7D32',
    fontSize: 12,
    fontWeight: '500',
  },
  section: {
    marginHorizontal: 20,
    marginBottom: 25,
  },
  sectionHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 15,
  },
  sectionTitle: {
    fontSize: 18,
    fontWeight: 'bold',
    color: '#333',
  },
  seeAllText: {
    color: '#2E7D32',
    fontSize: 14,
    fontWeight: '500',
  },
  forecastScroll: {
    marginLeft: -5,
  },
  forecastCard: {
    backgroundColor: '#FFFFFF',
    borderRadius: 12,
    padding: 15,
    marginRight: 10,
    alignItems: 'center',
    minWidth: 100,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.1,
    shadowRadius: 2,
    elevation: 2,
  },
  forecastDay: {
    fontSize: 14,
    fontWeight: '600',
    color: '#333',
    marginBottom: 8,
  },
  forecastTemp: {
    fontSize: 16,
    fontWeight: 'bold',
    color: '#333',
    marginBottom: 4,
  },
  forecastCondition: {
    fontSize: 11,
    color: '#666',
  },
  marketList: {
    backgroundColor: '#FFFFFF',
    borderRadius: 12,
    overflow: 'hidden',
  },
  marketItem: {
    flexDirection: 'row',
    alignItems: 'center',
    padding: 15,
    borderBottomWidth: 1,
    borderBottomColor: '#F5F5F5',
  },
  cropIcon: {
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: '#F0F7F0',
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: 12,
  },
  marketInfo: {
    flex: 1,
  },
  cropName: {
    fontSize: 16,
    fontWeight: '600',
    color: '#333',
  },
  cropGrade: {
    fontSize: 12,
    color: '#888',
    marginTop: 2,
  },
  priceContainer: {
    alignItems: 'flex-end',
  },
  cropPrice: {
    fontSize: 14,
    fontWeight: 'bold',
    color: '#2E7D32',
    marginBottom: 4,
  },
  trendIndicator: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 8,
    paddingVertical: 2,
    borderRadius: 10,
  },
  trendText: {
    fontSize: 10,
    fontWeight: '600',
    marginLeft: 2,
  },
  countiesScroll: {
    marginLeft: -5,
  },
  countyCard: {
    backgroundColor: '#FFFFFF',
    borderRadius: 12,
    padding: 15,
    marginRight: 10,
    alignItems: 'center',
    minWidth: 100,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.1,
    shadowRadius: 2,
    elevation: 2,
  },
  countyName: {
    fontSize: 14,
    fontWeight: '600',
    color: '#333',
    marginBottom: 8,
  },
  countyIcon: {
    marginBottom: 8,
  },
  countyTemp: {
    fontSize: 16,
    fontWeight: 'bold',
    color: '#333',
    marginBottom: 4,
  },
  countyCondition: {
    fontSize: 11,
    color: '#666',
  },
  quickActions: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginTop: 5,
  },
  actionButton: {
    alignItems: 'center',
    width: (width - 60) / 4,
  },
  actionIcon: {
    width: 56,
    height: 56,
    borderRadius: 28,
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: 8,
  },
  actionText: {
    fontSize: 12,
    color: '#333',
    textAlign: 'center',
  },
  activityList: {
    backgroundColor: '#FFFFFF',
    borderRadius: 12,
    overflow: 'hidden',
  },
  activityItem: {
    flexDirection: 'row',
    alignItems: 'center',
    padding: 15,
    borderBottomWidth: 1,
    borderBottomColor: '#F5F5F5',
  },
  activityIcon: {
    width: 36,
    height: 36,
    borderRadius: 18,
    backgroundColor: '#F5F5F5',
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: 12,
  },
  activityInfo: {
    flex: 1,
  },
  activityText: {
    fontSize: 14,
    color: '#666',
  },
  activityBold: {
    fontWeight: '600',
    color: '#333',
  },
  activityTime: {
    fontSize: 12,
    color: '#888',
    marginTop: 2,
  },
  activityAmount: {
    fontSize: 14,
    fontWeight: '600',
    color: '#2E7D32',
  },
  statusCard: {
    flexDirection: 'row',
    backgroundColor: '#E3F2FD',
    marginHorizontal: 20,
    marginBottom: 30,
    borderRadius: 12,
    padding: 15,
    alignItems: 'flex-start',
  },
  statusContent: {
    flex: 1,
    marginLeft: 12,
  },
  statusTitle: {
    fontSize: 14,
    fontWeight: 'bold',
    color: '#1976D2',
    marginBottom: 8,
  },
  statusText: {
    fontSize: 12,
    color: '#1976D2',
    lineHeight: 18,
  },
});

export default HomeScreen;
