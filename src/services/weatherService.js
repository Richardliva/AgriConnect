// Real Weather Service for AgriConnect
// Replace API_KEY with your actual OpenWeatherMap API key

const API_KEY = '4f709d9eff7446b489383192456b39a8'; // REPLACE THIS

// Map OpenWeatherMap condition codes to MaterialCommunityIcons
export const getWeatherIcon = (iconCode) => {
  const iconMap = {
    // Clear
    '01d': 'weather-sunny',
    '01n': 'weather-night',
    // Few clouds
    '02d': 'weather-partly-cloudy',
    '02n': 'weather-night-partly-cloudy',
    // Scattered clouds
    '03d': 'weather-cloudy',
    '03n': 'weather-cloudy',
    // Broken clouds
    '04d': 'weather-cloudy',
    '04n': 'weather-cloudy',
    // Shower rain
    '09d': 'weather-pouring',
    '09n': 'weather-pouring',
    // Rain
    '10d': 'weather-rainy',
    '10n': 'weather-rainy',
    // Thunderstorm
    '11d': 'weather-lightning',
    '11n': 'weather-lightning',
    // Snow
    '13d': 'weather-snowy',
    '13n': 'weather-snowy',
    // Mist
    '50d': 'weather-fog',
    '50n': 'weather-fog',
  };
  
  return iconMap[iconCode] || 'weather-cloudy';
};

// Fetch current weather data
export const fetchCurrentWeather = async (latitude, longitude) => {
  if (!API_KEY || API_KEY === 'YOUR_OPENWEATHERMAP_API_KEY_HERE') {
    throw new Error('OpenWeatherMap API key not configured. Please add your API key to weatherService.js');
  }

  try {
    const response = await fetch(
      `https://api.openweathermap.org/data/2.5/weather?lat=${latitude}&lon=${longitude}&appid=${API_KEY}&units=metric`
    );
    
    if (!response.ok) {
      throw new Error(`Weather API error: ${response.status}`);
    }
    
    const data = await response.json();
    
    return {
      temperature: Math.round(data.main.temp),
      feelsLike: Math.round(data.main.feels_like),
      condition: data.weather[0].main,
      description: data.weather[0].description,
      humidity: data.main.humidity,
      pressure: data.main.pressure,
      windSpeed: Math.round(data.wind.speed * 3.6), // Convert m/s to km/h
      windDirection: data.wind.deg,
      cloudiness: data.clouds.all,
      sunrise: new Date(data.sys.sunrise * 1000),
      sunset: new Date(data.sys.sunset * 1000),
      location: data.name,
      country: data.sys.country,
      icon: data.weather[0].icon,
      iconName: getWeatherIcon(data.weather[0].icon),
      visibility: data.visibility / 1000, // Convert to km
      lastUpdated: new Date(),
      isRealData: true,
    };
  } catch (error) {
    console.error('Error fetching weather data:', error);
    throw error;
  }
};

// Fetch 5-day forecast
export const fetchWeatherForecast = async (latitude, longitude) => {
  if (!API_KEY || API_KEY === 'YOUR_OPENWEATHERMAP_API_KEY_HERE') {
    throw new Error('OpenWeatherMap API key not configured');
  }

  try {
    const response = await fetch(
      `https://api.openweathermap.org/data/2.5/forecast?lat=${latitude}&lon=${longitude}&appid=${API_KEY}&units=metric`
    );
    
    if (!response.ok) {
      throw new Error(`Forecast API error: ${response.status}`);
    }
    
    const data = await response.json();
    
    // Group forecast by day and get one forecast per day at noon (12:00)
    const dailyForecasts = [];
    const processedDays = new Set();
    
    data.list.forEach((forecast) => {
      const date = new Date(forecast.dt * 1000);
      const day = date.toDateString();
      
      // Only take one forecast per day (around noon: 12:00)
      if (date.getHours() >= 11 && date.getHours() <= 13 && !processedDays.has(day)) {
        dailyForecasts.push({
          date: date,
          day: date.toLocaleDateString('en-KE', { weekday: 'short' }),
          temperature: Math.round(forecast.main.temp),
          minTemp: Math.round(forecast.main.temp_min),
          maxTemp: Math.round(forecast.main.temp_max),
          condition: forecast.weather[0].main,
          description: forecast.weather[0].description,
          humidity: forecast.main.humidity,
          windSpeed: Math.round(forecast.wind.speed * 3.6),
          icon: forecast.weather[0].icon,
          iconName: getWeatherIcon(forecast.weather[0].icon),
          precipitation: forecast.pop ? Math.round(forecast.pop * 100) : 0, // Probability of precipitation
        });
        
        processedDays.add(day);
      }
    });
    
    // Get exactly 5 days
    return dailyForecasts.slice(0, 5);
  } catch (error) {
    console.error('Error fetching forecast:', error);
    throw error;
  }
};

// Get hourly forecast for today
export const fetchHourlyForecast = async (latitude, longitude) => {
  if (!API_KEY || API_KEY === 'YOUR_OPENWEATHERMAP_API_KEY_HERE') {
    throw new Error('OpenWeatherMap API key not configured');
  }

  try {
    const response = await fetch(
      `https://api.openweathermap.org/data/2.5/forecast?lat=${latitude}&lon=${longitude}&appid=${API_KEY}&units=metric`
    );
    
    if (!response.ok) {
      throw new Error(`Hourly forecast API error: ${response.status}`);
    }
    
    const data = await response.json();
    
    // Get next 8 hours (3-hour intervals from OpenWeatherMap)
    const hourlyData = data.list.slice(0, 8).map((forecast) => {
      const date = new Date(forecast.dt * 1000);
      
      return {
        time: date.toLocaleTimeString('en-KE', { hour: 'numeric', hour12: true }),
        hour: date.getHours(),
        temperature: Math.round(forecast.main.temp),
        condition: forecast.weather[0].main,
        icon: forecast.weather[0].icon,
        iconName: getWeatherIcon(forecast.weather[0].icon),
        precipitation: forecast.pop ? Math.round(forecast.pop * 100) : 0,
        humidity: forecast.main.humidity,
      };
    });
    
    return hourlyData;
  } catch (error) {
    console.error('Error fetching hourly forecast:', error);
    throw error;
  }
};

// Get weather alerts for the area (if any)
export const fetchWeatherAlerts = async (latitude, longitude) => {
  if (!API_KEY || API_KEY === 'YOUR_OPENWEATHERMAP_API_KEY_HERE') {
    throw new Error('OpenWeatherMap API key not configured');
  }

  try {
    const response = await fetch(
      `https://api.openweathermap.org/data/2.5/onecall?lat=${latitude}&lon=${longitude}&exclude=current,minutely,hourly,daily&appid=${API_KEY}`
    );
    
    if (!response.ok) {
      // No alerts endpoint in free tier, return empty
      return [];
    }
    
    const data = await response.json();
    
    if (data.alerts) {
      return data.alerts.map(alert => ({
        event: alert.event,
        description: alert.description,
        start: new Date(alert.start * 1000),
        end: new Date(alert.end * 1000),
        sender: alert.sender_name,
      }));
    }
    
    return [];
  } catch (error) {
    console.error('Error fetching weather alerts:', error);
    return [];
  }
};

// Get agriculture-specific weather data
export const getAgricultureWeatherData = (weatherData) => {
  if (!weatherData) return null;
  
  const { temperature, humidity, windSpeed, condition } = weatherData;
  
  let advisory = '';
  let riskLevel = 'low';
  let recommendations = [];
  
  // Agriculture-specific recommendations based on weather
  if (temperature > 30) {
    advisory = 'High temperatures: Consider irrigation';
    riskLevel = 'medium';
    recommendations.push('Water crops in early morning or late evening');
    recommendations.push('Consider shade for sensitive crops');
  }
  
  if (temperature < 15) {
    advisory = 'Low temperatures: Protect sensitive crops';
    riskLevel = 'medium';
    recommendations.push('Cover young plants overnight');
    recommendations.push('Delay planting of temperature-sensitive crops');
  }
  
  if (humidity > 80) {
    advisory = 'High humidity: Risk of fungal diseases';
    riskLevel = 'high';
    recommendations.push('Apply fungicide if necessary');
    recommendations.push('Ensure good air circulation');
    recommendations.push('Avoid overhead watering');
  }
  
  if (windSpeed > 20) {
    advisory = 'High winds: Secure structures and young plants';
    riskLevel = 'medium';
    recommendations.push('Stake tall plants');
    recommendations.push('Check greenhouse covers');
  }
  
  if (condition.toLowerCase().includes('rain')) {
    advisory = 'Rain expected: Good for irrigation';
    riskLevel = 'low';
    recommendations.push('Collect rainwater if possible');
    recommendations.push('Delay chemical applications');
  }
  
  if (condition.toLowerCase().includes('drizzle') || condition.toLowerCase().includes('light rain')) {
    advisory = 'Light rain: Good planting conditions';
    riskLevel = 'low';
    recommendations.push('Ideal time for transplanting');
    recommendations.push('Good for seed germination');
  }
  
  if (condition.toLowerCase().includes('heavy rain')) {
    advisory = 'Heavy rain: Risk of soil erosion';
    riskLevel = 'high';
    recommendations.push('Check drainage systems');
    recommendations.push('Avoid field work during heavy rain');
  }
  
  if (condition.toLowerCase().includes('storm') || condition.toLowerCase().includes('thunder')) {
    advisory = 'Storm warning: Take precautions';
    riskLevel = 'high';
    recommendations.push('Secure farm equipment');
    recommendations.push('Stay indoors during lightning');
    recommendations.push('Check drainage systems');
  }
  
  // Default good conditions
  if (!advisory) {
    advisory = 'Good planting and farming conditions';
    recommendations.push('Ideal time for most farming activities');
    recommendations.push('Good conditions for plant growth');
  }
  
  return {
    advisory,
    riskLevel,
    recommendations,
    suitableFor: {
      planting: temperature >= 18 && temperature <= 28 && !condition.toLowerCase().includes('heavy'),
      irrigation: humidity < 70,
      spraying: windSpeed < 15 && !condition.toLowerCase().includes('rain'),
      harvesting: !condition.toLowerCase().includes('rain'),
    }
  };
};

export default {
  fetchCurrentWeather,
  fetchWeatherForecast,
  fetchHourlyForecast,
  fetchWeatherAlerts,
  getAgricultureWeatherData,
  getWeatherIcon,
};
