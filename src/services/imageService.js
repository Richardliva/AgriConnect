import * as ImagePicker from 'expo-image-picker';
import { Platform } from 'react-native';

export const requestCameraPermission = async () => {
  if (Platform.OS !== 'web') {
    const { status } = await ImagePicker.requestCameraPermissionsAsync();
    if (status !== 'granted') {
      alert('Sorry, we need camera permissions to make this work!');
      return false;
    }
  }
  return true;
};

export const requestGalleryPermission = async () => {
  const { status } = await ImagePicker.requestMediaLibraryPermissionsAsync();
  if (status !== 'granted') {
    alert('Sorry, we need gallery permissions to make this work!');
    return false;
  }
  return true;
};

export const takePhoto = async () => {
  const hasPermission = await requestCameraPermission();
  if (!hasPermission) return null;

  const result = await ImagePicker.launchCameraAsync({
    mediaTypes: ImagePicker.MediaTypeOptions.Images,
    allowsEditing: true,
    aspect: [4, 3],
    quality: 0.8,
  });

  if (!result.canceled) {
    return {
      uri: result.assets[0].uri,
      width: result.assets[0].width,
      height: result.assets[0].height,
      type: 'image/jpeg',
      name: `crop_${Date.now()}.jpg`,
    };
  }
  return null;
};

export const pickImage = async () => {
  const hasPermission = await requestGalleryPermission();
  if (!hasPermission) return null;

  const result = await ImagePicker.launchImageLibraryAsync({
    mediaTypes: ImagePicker.MediaTypeOptions.Images,
    allowsEditing: true,
    aspect: [4, 3],
    quality: 0.8,
    allowsMultipleSelection: true,
    selectionLimit: 4,
  });

  if (!result.canceled) {
    return result.assets.map((asset, index) => ({
      uri: asset.uri,
      width: asset.width,
      height: asset.height,
      type: 'image/jpeg',
      name: `crop_${Date.now()}_${index}.jpg`,
    }));
  }
  return [];
};

export const analyzeCropImage = async (imageUri) => {
  // This is where we would integrate with AI service
  // For now, return mock analysis
  console.log('Analyzing crop image:', imageUri);
  
  // Simulate AI processing
  await new Promise(resolve => setTimeout(resolve, 2000));
  
  const diseases = [
    'Late Blight', 'Early Blight', 'Powdery Mildew', 'Rust', 'Leaf Spot',
    'Bacterial Wilt', 'Fusarium Wilt', 'Anthracnose', 'Downy Mildew',
  ];
  
  const randomDisease = diseases[Math.floor(Math.random() * diseases.length)];
  
  return {
    disease: randomDisease,
    confidence: (80 + Math.random() * 20).toFixed(1),
    symptoms: [
      'Brown spots on leaves',
      'Yellowing of leaves',
      'White powdery substance',
      'Wilting during day',
    ].slice(0, 2 + Math.floor(Math.random() * 2)),
    treatment: [
      'Apply fungicide every 7 days',
      'Remove infected leaves',
      'Improve air circulation',
      'Water at soil level, not leaves',
      'Use resistant varieties next season',
    ].slice(0, 3),
    organicSolutions: [
      'Neem oil spray',
      'Baking soda solution',
      'Garlic spray',
      'Copper fungicide',
    ].slice(0, 2),
    prevention: [
      'Rotate crops yearly',
      'Space plants properly',
      'Avoid overhead watering',
      'Remove plant debris',
    ].slice(0, 3),
  };
};

export default {
  requestCameraPermission,
  requestGalleryPermission,
  takePhoto,
  pickImage,
  analyzeCropImage,
};
