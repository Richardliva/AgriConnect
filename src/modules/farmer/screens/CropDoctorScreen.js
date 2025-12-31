import React, { useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  Image,
  TextInput,
  Alert,
} from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import MaterialCommunityIcons from 'react-native-vector-icons/MaterialCommunityIcons';
import * as ImagePicker from 'expo-image-picker';

const CropDoctorScreen = ({ navigation }) => {
  const insets = useSafeAreaInsets();
  const [cropImage, setCropImage] = useState(null);
  const [cropType, setCropType] = useState('');
  const [symptoms, setSymptoms] = useState('');
  const [isAnalyzing, setIsAnalyzing] = useState(false);
  const [analysisResult, setAnalysisResult] = useState(null);

  const commonDiseases = [
    { name: 'Maize Lethal Necrosis', crop: 'Maize', severity: 'High', treatment: 'Remove infected plants' },
    { name: 'Tomato Blight', crop: 'Tomatoes', severity: 'Medium', treatment: 'Apply fungicide' },
    { name: 'Coffee Leaf Rust', crop: 'Coffee', severity: 'High', treatment: 'Prune affected leaves' },
    { name: 'Banana Wilt', crop: 'Banana', severity: 'Critical', treatment: 'Uproot and burn' },
    { name: 'Potato Late Blight', crop: 'Potatoes', severity: 'Medium', treatment: 'Copper-based spray' },
  ];

  const pickImage = async () => {
    try {
      const { status } = await ImagePicker.requestMediaLibraryPermissionsAsync();
      if (status !== 'granted') {
        Alert.alert('Permission Required', 'We need camera roll permissions to upload photos.');
        return;
      }

      const result = await ImagePicker.launchImageLibraryAsync({
        mediaTypes: 'images',
        allowsEditing: true,
        aspect: [4, 3],
        quality: 0.8,
      });

      if (!result.canceled) {
        setCropImage(result.assets[0].uri);
      }
    } catch (error) {
      Alert.alert('Error', 'Failed to pick image: ' + error.message);
    }
  };

  const takePhoto = async () => {
    try {
      const { status } = await ImagePicker.requestCameraPermissionsAsync();
      if (status !== 'granted') {
        Alert.alert('Permission Required', 'We need camera permissions to take photos.');
        return;
      }

      const result = await ImagePicker.launchCameraAsync({
        allowsEditing: true,
        aspect: [4, 3],
        quality: 0.8,
      });

      if (!result.canceled) {
        setCropImage(result.assets[0].uri);
      }
    } catch (error) {
      Alert.alert('Error', 'Failed to take photo: ' + error.message);
    }
  };

  const analyzeCrop = () => {
    if (!cropImage) {
      Alert.alert('No Image', 'Please upload a photo of your crop');
      return;
    }

    setIsAnalyzing(true);
    // Simulate AI analysis
    setTimeout(() => {
      setIsAnalyzing(false);
      setAnalysisResult({
        disease: 'Maize Lethal Necrosis',
        confidence: '85%',
        description: 'This appears to be Maize Lethal Necrosis, a viral disease spread by insects.',
        treatment: [
          'Remove and destroy infected plants immediately',
          'Control insect vectors with appropriate pesticides',
          'Plant resistant varieties if available',
          'Practice crop rotation',
        ],
        prevention: [
          'Use certified disease-free seeds',
          'Maintain field hygiene',
          'Monitor for insect pests regularly',
        ],
        severity: 'High',
        urgency: 'Immediate action required',
      });
    }, 2000);
  };

  const renderResult = () => {
    if (!analysisResult) return null;

    return (
      <View style={styles.resultCard}>
        <View style={styles.resultHeader}>
          <Text style={styles.resultTitle}>Analysis Result</Text>
          <View style={[
            styles.severityBadge,
            { backgroundColor: analysisResult.severity === 'High' ? '#FF4444' : '#FF9800' }
          ]}>
            <Text style={styles.severityText}>{analysisResult.severity} Severity</Text>
          </View>
        </View>

        <View style={styles.diseaseInfo}>
          <Text style={styles.diseaseName}>{analysisResult.disease}</Text>
          <Text style={styles.confidenceText}>{analysisResult.confidence} confidence</Text>
        </View>

        <Text style={styles.description}>{analysisResult.description}</Text>

        <View style={styles.treatmentSection}>
          <Text style={styles.sectionTitle}>Recommended Treatment:</Text>
          {analysisResult.treatment.map((item, index) => (
            <View key={index} style={styles.treatmentItem}>
              <MaterialCommunityIcons name="check-circle" size={16} color="#4CAF50" />
              <Text style={styles.treatmentText}>{item}</Text>
            </View>
          ))}
        </View>

        <View style={styles.preventionSection}>
          <Text style={styles.sectionTitle}>Prevention for Future:</Text>
          {analysisResult.prevention.map((item, index) => (
            <View key={index} style={styles.preventionItem}>
              <MaterialCommunityIcons name="shield-check" size={16} color="#2196F3" />
              <Text style={styles.preventionText}>{item}</Text>
            </View>
          ))}
        </View>

        <View style={styles.urgencyAlert}>
          <MaterialCommunityIcons name="alert-circle" size={20} color="#FF4444" />
          <Text style={styles.urgencyText}>{analysisResult.urgency}</Text>
        </View>
      </View>
    );
  };

  return (
    <View style={[styles.container, { paddingTop: insets.top }]}>
      <ScrollView style={styles.scrollView} showsVerticalScrollIndicator={false}>
        {/* Header */}
        <View style={styles.header}>
          <TouchableOpacity
            onPress={() => navigation.goBack()}
            style={styles.backButton}
          >
            <MaterialCommunityIcons name="arrow-left" size={24} color="#333" />
          </TouchableOpacity>
          <Text style={styles.headerTitle}>Crop Doctor</Text>
          <TouchableOpacity style={styles.historyButton}>
            <MaterialCommunityIcons name="history" size={24} color="#2E7D32" />
          </TouchableOpacity>
        </View>

        {/* Hero Section */}
        <View style={styles.heroSection}>
          <View style={styles.heroContent}>
            <Text style={styles.heroTitle}>AI-Powered Crop Diagnosis</Text>
            <Text style={styles.heroSubtitle}>
              Upload a photo of your sick crop for instant diagnosis and treatment advice
            </Text>
          </View>
          <View style={styles.heroIcon}>
            <MaterialCommunityIcons name="robot" size={60} color="#2E7D32" />
          </View>
        </View>

        {/* Image Upload */}
        <View style={styles.uploadSection}>
          <Text style={styles.sectionTitle}>Upload Crop Photo</Text>
          <View style={styles.photoSection}>
            {cropImage ? (
              <View style={styles.imagePreviewContainer}>
                <Image source={{ uri: cropImage }} style={styles.imagePreview} />
                <TouchableOpacity
                  style={styles.removeImageButton}
                  onPress={() => setCropImage(null)}
                >
                  <MaterialCommunityIcons name="close-circle" size={24} color="#FF4444" />
                </TouchableOpacity>
              </View>
            ) : (
              <View style={styles.photoPlaceholder}>
                <MaterialCommunityIcons name="camera-plus" size={48} color="#aaa" />
                <Text style={styles.photoPlaceholderText}>Take or upload photo of affected crop</Text>
              </View>
            )}
            
            <View style={styles.photoButtons}>
              <TouchableOpacity style={styles.photoButton} onPress={pickImage}>
                <MaterialCommunityIcons name="image" size={20} color="#2E7D32" />
                <Text style={styles.photoButtonText}>Gallery</Text>
              </TouchableOpacity>
              
              <TouchableOpacity style={styles.photoButton} onPress={takePhoto}>
                <MaterialCommunityIcons name="camera" size={20} color="#2E7D32" />
                <Text style={styles.photoButtonText}>Camera</Text>
              </TouchableOpacity>
            </View>
          </View>
        </View>

        {/* Crop Details Form */}
        <View style={styles.formSection}>
          <Text style={styles.sectionTitle}>Crop Information</Text>
          
          <View style={styles.formGroup}>
            <Text style={styles.label}>Crop Type *</Text>
            <TextInput
              style={styles.input}
              placeholder="e.g., Maize, Tomatoes, Coffee"
              value={cropType}
              onChangeText={setCropType}
            />
          </View>

          <View style={styles.formGroup}>
            <Text style={styles.label}>Observed Symptoms</Text>
            <TextInput
              style={[styles.input, styles.textArea]}
              placeholder="Describe what you're seeing (yellow leaves, spots, wilting, etc.)"
              value={symptoms}
              onChangeText={setSymptoms}
              multiline
              numberOfLines={4}
            />
          </View>

          <TouchableOpacity 
            style={[styles.analyzeButton, isAnalyzing && styles.analyzeButtonDisabled]}
            onPress={analyzeCrop}
            disabled={isAnalyzing}
          >
            {isAnalyzing ? (
              <>
                <MaterialCommunityIcons name="loading" size={20} color="#fff" />
                <Text style={styles.analyzeButtonText}>Analyzing...</Text>
              </>
            ) : (
              <>
                <MaterialCommunityIcons name="magnify" size={20} color="#fff" />
                <Text style={styles.analyzeButtonText}>Analyze Crop</Text>
              </>
            )}
          </TouchableOpacity>
        </View>

        {/* Analysis Result */}
        {renderResult()}

        {/* Common Diseases */}
        <View style={styles.commonDiseases}>
          <View style={styles.sectionHeader}>
            <Text style={styles.sectionTitle}>Common Diseases in Kenya</Text>
            <TouchableOpacity>
              <Text style={styles.seeAllText}>See All →</Text>
            </TouchableOpacity>
          </View>
          
          <ScrollView horizontal showsHorizontalScrollIndicator={false}>
            <View style={styles.diseasesContainer}>
              {commonDiseases.map((disease, index) => (
                <View key={index} style={styles.diseaseCard}>
                  <View style={styles.diseaseHeader}>
                    <Text style={styles.diseaseNameSmall}>{disease.name}</Text>
                    <View style={[
                      styles.diseaseSeverity,
                      { backgroundColor: disease.severity === 'High' ? '#FF4444' : '#FF9800' }
                    ]}>
                      <Text style={styles.diseaseSeverityText}>{disease.severity}</Text>
                    </View>
                  </View>
                  <Text style={styles.diseaseCrop}>{disease.crop}</Text>
                  <Text style={styles.diseaseTreatment} numberOfLines={2}>
                    {disease.treatment}
                  </Text>
                  <TouchableOpacity style={styles.detailsButton}>
                    <Text style={styles.detailsButtonText}>View Details</Text>
                  </TouchableOpacity>
                </View>
              ))}
            </View>
          </ScrollView>
        </View>

        {/* Tips */}
        <View style={styles.tipsSection}>
          <Text style={styles.sectionTitle}>Tips for Better Photos</Text>
          <View style={styles.tipsContainer}>
            <View style={styles.tipItem}>
              <MaterialCommunityIcons name="camera" size={20} color="#2E7D32" />
              <Text style={styles.tipText}>Take clear, well-lit photos</Text>
            </View>
            <View style={styles.tipItem}>
              <MaterialCommunityIcons name="leaf" size={20} color="#2E7D32" />
              <Text style={styles.tipText}>Include both healthy and affected leaves</Text>
            </View>
            <View style={styles.tipItem}>
              <MaterialCommunityIcons name="ruler" size={20} color="#2E7D32" />
              <Text style={styles.tipText}>Include a coin for scale reference</Text>
            </View>
            <View style={styles.tipItem}>
              <MaterialCommunityIcons name="weather-sunny" size={20} color="#2E7D32" />
              <Text style={styles.tipText}>Natural daylight works best</Text>
            </View>
          </View>
        </View>

        {/* Emergency Contact */}
        <View style={styles.emergencySection}>
          <View style={styles.emergencyHeader}>
            <MaterialCommunityIcons name="alert-octagon" size={24} color="#FF4444" />
            <Text style={styles.emergencyTitle}>Emergency Support</Text>
          </View>
          <Text style={styles.emergencyText}>
            For critical disease outbreaks affecting large areas, contact the Ministry of Agriculture immediately.
          </Text>
          <TouchableOpacity style={styles.emergencyButton}>
            <MaterialCommunityIcons name="phone" size={18} color="#fff" />
            <Text style={styles.emergencyButtonText}>Call Emergency Line: 0800-722-222</Text>
          </TouchableOpacity>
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
    backgroundColor: '#fff',
    borderBottomWidth: 1,
    borderBottomColor: '#e0e0e0',
  },
  backButton: {
    padding: 5,
  },
  headerTitle: {
    fontSize: 18,
    fontWeight: 'bold',
    color: '#333',
  },
  historyButton: {
    padding: 5,
  },
  heroSection: {
    flexDirection: 'row',
    backgroundColor: '#E8F5E8',
    marginHorizontal: 20,
    marginTop: 20,
    borderRadius: 15,
    padding: 20,
    alignItems: 'center',
  },
  heroContent: {
    flex: 1,
  },
  heroTitle: {
    fontSize: 20,
    fontWeight: 'bold',
    color: '#2E7D32',
    marginBottom: 5,
  },
  heroSubtitle: {
    fontSize: 14,
    color: '#666',
    lineHeight: 20,
  },
  heroIcon: {
    marginLeft: 20,
  },
  uploadSection: {
    marginHorizontal: 20,
    marginTop: 25,
  },
  sectionTitle: {
    fontSize: 18,
    fontWeight: 'bold',
    color: '#333',
    marginBottom: 15,
  },
  photoSection: {
    backgroundColor: '#fff',
    borderRadius: 12,
    padding: 15,
    borderWidth: 1,
    borderColor: '#ddd',
    alignItems: 'center',
  },
  imagePreviewContainer: {
    position: 'relative',
    width: '100%',
    alignItems: 'center',
  },
  imagePreview: {
    width: '100%',
    height: 200,
    borderRadius: 8,
    marginBottom: 10,
  },
  removeImageButton: {
    position: 'absolute',
    top: -10,
    right: -10,
    backgroundColor: 'white',
    borderRadius: 12,
  },
  photoPlaceholder: {
    height: 150,
    justifyContent: 'center',
    alignItems: 'center',
    width: '100%',
    borderWidth: 2,
    borderColor: '#e0e0e0',
    borderStyle: 'dashed',
    borderRadius: 8,
    marginBottom: 15,
  },
  photoPlaceholderText: {
    marginTop: 10,
    color: '#aaa',
    fontSize: 14,
    textAlign: 'center',
  },
  photoButtons: {
    flexDirection: 'row',
    justifyContent: 'space-around',
    width: '100%',
  },
  photoButton: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#E8F5E8',
    paddingHorizontal: 20,
    paddingVertical: 10,
    borderRadius: 20,
    minWidth: 120,
    justifyContent: 'center',
  },
  photoButtonText: {
    marginLeft: 8,
    color: '#2E7D32',
    fontWeight: '500',
  },
  formSection: {
    marginHorizontal: 20,
    marginTop: 25,
  },
  formGroup: {
    marginBottom: 20,
  },
  label: {
    fontSize: 14,
    fontWeight: '500',
    color: '#333',
    marginBottom: 8,
  },
  input: {
    backgroundColor: '#fff',
    borderRadius: 8,
    padding: 12,
    fontSize: 16,
    borderWidth: 1,
    borderColor: '#ddd',
  },
  textArea: {
    height: 100,
    textAlignVertical: 'top',
  },
  analyzeButton: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#2E7D32',
    borderRadius: 8,
    padding: 16,
    justifyContent: 'center',
    marginTop: 10,
  },
  analyzeButtonDisabled: {
    backgroundColor: '#a5d6a7',
  },
  analyzeButtonText: {
    color: '#fff',
    fontSize: 16,
    fontWeight: 'bold',
    marginLeft: 10,
  },
  resultCard: {
    backgroundColor: '#fff',
    marginHorizontal: 20,
    marginTop: 25,
    borderRadius: 12,
    padding: 20,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 3,
  },
  resultHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 15,
  },
  resultTitle: {
    fontSize: 20,
    fontWeight: 'bold',
    color: '#333',
  },
  severityBadge: {
    paddingHorizontal: 10,
    paddingVertical: 5,
    borderRadius: 15,
  },
  severityText: {
    color: '#fff',
    fontSize: 12,
    fontWeight: 'bold',
  },
  diseaseInfo: {
    marginBottom: 15,
  },
  diseaseName: {
    fontSize: 18,
    fontWeight: 'bold',
    color: '#333',
  },
  confidenceText: {
    fontSize: 14,
    color: '#666',
    marginTop: 5,
  },
  description: {
    fontSize: 14,
    color: '#666',
    lineHeight: 20,
    marginBottom: 15,
  },
  treatmentSection: {
    marginBottom: 20,
  },
  sectionTitle: {
    fontSize: 16,
    fontWeight: 'bold',
    color: '#333',
    marginBottom: 10,
  },
  treatmentItem: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    marginBottom: 8,
  },
  treatmentText: {
    flex: 1,
    marginLeft: 8,
    fontSize: 14,
    color: '#666',
    lineHeight: 20,
  },
  preventionSection: {
    marginBottom: 20,
  },
  preventionItem: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    marginBottom: 8,
  },
  preventionText: {
    flex: 1,
    marginLeft: 8,
    fontSize: 14,
    color: '#666',
    lineHeight: 20,
  },
  urgencyAlert: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#FFEBEE',
    padding: 12,
    borderRadius: 8,
    marginTop: 10,
  },
  urgencyText: {
    flex: 1,
    marginLeft: 10,
    color: '#D32F2F',
    fontWeight: '500',
  },
  commonDiseases: {
    marginHorizontal: 20,
    marginTop: 25,
  },
  sectionHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 15,
  },
  seeAllText: {
    color: '#2E7D32',
    fontSize: 14,
    fontWeight: '500',
  },
  diseasesContainer: {
    flexDirection: 'row',
    paddingBottom: 10,
  },
  diseaseCard: {
    backgroundColor: '#fff',
    borderRadius: 10,
    padding: 15,
    marginRight: 10,
    width: 180,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 2,
  },
  diseaseHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
    marginBottom: 8,
  },
  diseaseNameSmall: {
    flex: 1,
    fontSize: 14,
    fontWeight: 'bold',
    color: '#333',
  },
  diseaseSeverity: {
    paddingHorizontal: 6,
    paddingVertical: 2,
    borderRadius: 4,
    marginLeft: 5,
  },
  diseaseSeverityText: {
    color: '#fff',
    fontSize: 10,
    fontWeight: 'bold',
  },
  diseaseCrop: {
    fontSize: 12,
    color: '#666',
    marginBottom: 8,
  },
  diseaseTreatment: {
    fontSize: 12,
    color: '#666',
    lineHeight: 16,
    marginBottom: 10,
  },
  detailsButton: {
    backgroundColor: '#f5f5f5',
    paddingHorizontal: 10,
    paddingVertical: 6,
    borderRadius: 4,
    alignSelf: 'flex-start',
  },
  detailsButtonText: {
    fontSize: 12,
    color: '#666',
    fontWeight: '500',
  },
  tipsSection: {
    marginHorizontal: 20,
    marginTop: 25,
  },
  tipsContainer: {
    backgroundColor: '#fff',
    borderRadius: 12,
    padding: 20,
  },
  tipItem: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 15,
  },
  tipText: {
    flex: 1,
    marginLeft: 10,
    fontSize: 14,
    color: '#666',
  },
  emergencySection: {
    marginHorizontal: 20,
    marginTop: 25,
    marginBottom: 30,
    backgroundColor: '#FFF3E0',
    borderRadius: 12,
    padding: 20,
  },
  emergencyHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 10,
  },
  emergencyTitle: {
    marginLeft: 10,
    fontSize: 16,
    fontWeight: 'bold',
    color: '#333',
  },
  emergencyText: {
    fontSize: 14,
    color: '#666',
    lineHeight: 20,
    marginBottom: 15,
  },
  emergencyButton: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#FF4444',
    paddingHorizontal: 15,
    paddingVertical: 12,
    borderRadius: 8,
    justifyContent: 'center',
  },
  emergencyButtonText: {
    marginLeft: 8,
    color: '#fff',
    fontSize: 14,
    fontWeight: 'bold',
  },
});

export default CropDoctorScreen;
