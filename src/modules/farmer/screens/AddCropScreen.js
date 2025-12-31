import React, { useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TextInput,
  TouchableOpacity,
  SafeAreaView,
  Alert,
  Platform,
  Image,
} from 'react-native';
import MaterialCommunityIcons from 'react-native-vector-icons/MaterialCommunityIcons';
import * as ImagePicker from 'expo-image-picker';
import { useDispatch } from 'react-redux';
import { addCrop } from '../../../redux/slices/cropSlice';
import { formatDate } from '../../../utils/dateFormatter';

const AddCropScreen = ({ navigation }) => {
  const dispatch = useDispatch();
  const [formData, setFormData] = useState({
    cropName: '',
    category: 'Cereals',
    quantity: '',
    unit: 'kg',
    price: '',
    description: '',
    county: '',
    harvestDate: '',
    image: null,
  });

  const [isSubmitting, setIsSubmitting] = useState(false);

  const categories = ['Cereals', 'Vegetables', 'Fruits', 'Legumes', 'Tubers', 'Spices', 'Others'];
  const units = ['kg', 'g', 'bags', 'pieces', 'crates', 'litres'];

  const pickImage = async () => {
    try {
      // Request permissions
      const { status } = await ImagePicker.requestMediaLibraryPermissionsAsync();
      if (status !== 'granted') {
        Alert.alert('Permission Required', 'We need camera roll permissions to upload photos.');
        return;
      }

      // Launch image picker - FIXED: Use ImagePicker.MediaType.Images
      const result = await ImagePicker.launchImageLibraryAsync({
        mediaTypes: 'images',
        allowsEditing: true,
        aspect: [4, 3],
        quality: 0.8,
      });

      if (!result.canceled) {
        setFormData({ ...formData, image: result.assets[0].uri });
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
        setFormData({ ...formData, image: result.assets[0].uri });
      }
    } catch (error) {
      Alert.alert('Error', 'Failed to take photo: ' + error.message);
    }
  };

  const handleSubmit = () => {
    if (!formData.cropName || !formData.quantity || !formData.price || !formData.county) {
      Alert.alert('Missing Information', 'Please fill in all required fields (name, quantity, price, location)');
      return;
    }

    if (isNaN(formData.quantity) || isNaN(formData.price)) {
      Alert.alert('Invalid Input', 'Quantity and Price must be numbers');
      return;
    }

    setIsSubmitting(true);

    try {
      // Prepare crop data
      const cropData = {
        cropName: formData.cropName,
        category: formData.category,
        quantity: parseFloat(formData.quantity),
        unit: formData.unit,
        price: parseFloat(formData.price),
        description: formData.description,
        county: formData.county,
        harvestDate: formData.harvestDate || formatDate(new Date()),
        image: formData.image,
        grade: 'A', // Default grade
        status: 'active',
        dateAdded: new Date().toISOString(),
      };

      // Dispatch to Redux
      dispatch(addCrop(cropData));

      // Show success message
      Alert.alert(
        'Success!',
        'Your crop has been listed successfully.',
        [
          {
            text: 'OK',
            onPress: () => {
              // Reset form
              setFormData({
                cropName: '',
                category: 'Cereals',
                quantity: '',
                unit: 'kg',
                price: '',
                description: '',
                county: '',
                harvestDate: '',
                image: null,
              });
              navigation.navigate('Home');
            },
          },
        ]
      );
    } catch (error) {
      Alert.alert('Error', 'Failed to add crop: ' + error.message);
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleCategoryChange = (value) => {
    setFormData({ ...formData, category: value });
  };

  const handleUnitChange = (value) => {
    setFormData({ ...formData, unit: value });
  };

  return (
    <SafeAreaView style={styles.container}>
      <ScrollView showsVerticalScrollIndicator={false}>
        {/* Header */}
        <View style={styles.header}>
          <TouchableOpacity
            onPress={() => navigation.goBack()}
            style={styles.backButton}
          >
            <MaterialCommunityIcons name="arrow-left" size={24} color="#333" />
          </TouchableOpacity>
          <Text style={styles.headerTitle}>Add New Crop</Text>
          <View style={styles.placeholder} />
        </View>

        {/* Photo Upload Section */}
        <View style={styles.form}>
          <View style={styles.formGroup}>
            <Text style={styles.label}>Crop Photo</Text>
            <View style={styles.photoSection}>
              {formData.image ? (
                <View style={styles.imagePreviewContainer}>
                  <Image source={{ uri: formData.image }} style={styles.imagePreview} />
                  <TouchableOpacity
                    style={styles.removeImageButton}
                    onPress={() => setFormData({ ...formData, image: null })}
                  >
                    <MaterialCommunityIcons name="close-circle" size={24} color="#FF4444" />
                  </TouchableOpacity>
                </View>
              ) : (
                <View style={styles.photoPlaceholder}>
                  <MaterialCommunityIcons name="camera-plus" size={48} color="#aaa" />
                  <Text style={styles.photoPlaceholderText}>Add photo for better visibility</Text>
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

          {/* Crop Name */}
          <View style={styles.formGroup}>
            <Text style={styles.label}>Crop Name *</Text>
            <TextInput
              style={styles.input}
              placeholder="e.g., Maize, Tomatoes, Avocado"
              value={formData.cropName}
              onChangeText={(text) => setFormData({ ...formData, cropName: text })}
            />
          </View>

          {/* Category */}
          <View style={styles.formGroup}>
            <Text style={styles.label}>Category *</Text>
            <ScrollView horizontal showsHorizontalScrollIndicator={false} style={styles.categoryScroll}>
              {categories.map((category) => (
                <TouchableOpacity
                  key={category}
                  style={[
                    styles.categoryButton,
                    formData.category === category && styles.selectedCategoryButton,
                  ]}
                  onPress={() => handleCategoryChange(category)}
                >
                  <Text style={[
                    styles.categoryButtonText,
                    formData.category === category && styles.selectedCategoryButtonText,
                  ]}>
                    {category}
                  </Text>
                </TouchableOpacity>
              ))}
            </ScrollView>
          </View>

          {/* Quantity and Unit */}
          <View style={styles.row}>
            <View style={[styles.formGroup, { flex: 1, marginRight: 10 }]}>
              <Text style={styles.label}>Quantity *</Text>
              <TextInput
                style={styles.input}
                placeholder="e.g., 100"
                keyboardType="numeric"
                value={formData.quantity}
                onChangeText={(text) => setFormData({ ...formData, quantity: text })}
              />
            </View>
            <View style={[styles.formGroup, { flex: 1 }]}>
              <Text style={styles.label}>Unit *</Text>
              <ScrollView horizontal showsHorizontalScrollIndicator={false} style={styles.unitScroll}>
                {units.map((unit) => (
                  <TouchableOpacity
                    key={unit}
                    style={[
                      styles.unitButton,
                      formData.unit === unit && styles.selectedUnitButton,
                    ]}
                    onPress={() => handleUnitChange(unit)}
                  >
                    <Text style={[
                      styles.unitButtonText,
                      formData.unit === unit && styles.selectedUnitButtonText,
                    ]}>
                      {unit}
                    </Text>
                  </TouchableOpacity>
                ))}
              </ScrollView>
            </View>
          </View>

          {/* Price */}
          <View style={styles.formGroup}>
            <Text style={styles.label}>Price per unit (KES) *</Text>
            <TextInput
              style={styles.input}
              placeholder="e.g., 50"
              keyboardType="numeric"
              value={formData.price}
              onChangeText={(text) => setFormData({ ...formData, price: text })}
            />
          </View>

          {/* Location */}
          <View style={styles.formGroup}>
            <Text style={styles.label}>County/Location *</Text>
            <TextInput
              style={styles.input}
              placeholder="e.g., Kiambu, Nairobi, Nakuru"
              value={formData.county}
              onChangeText={(text) => setFormData({ ...formData, county: text })}
            />
          </View>

          {/* Harvest Date */}
          <View style={styles.formGroup}>
            <Text style={styles.label}>Expected Harvest Date</Text>
            <TextInput
              style={styles.input}
              placeholder={`e.g., ${formatDate(new Date())}`}
              value={formData.harvestDate}
              onChangeText={(text) => setFormData({ ...formData, harvestDate: text })}
            />
          </View>

          {/* Description */}
          <View style={styles.formGroup}>
            <Text style={styles.label}>Description</Text>
            <TextInput
              style={[styles.input, styles.textArea]}
              placeholder="Describe your crop (quality, organic, storage conditions, etc.)"
              multiline
              numberOfLines={4}
              value={formData.description}
              onChangeText={(text) => setFormData({ ...formData, description: text })}
            />
          </View>

          {/* Submit Button */}
          <TouchableOpacity 
            style={[styles.submitButton, isSubmitting && styles.submitButtonDisabled]} 
            onPress={handleSubmit}
            disabled={isSubmitting}
          >
            {isSubmitting ? (
              <Text style={styles.submitButtonText}>Adding Crop...</Text>
            ) : (
              <Text style={styles.submitButtonText}>Add Crop Listing</Text>
            )}
          </TouchableOpacity>

          {/* Tips */}
          <View style={styles.tipsContainer}>
            <MaterialCommunityIcons
              name="lightbulb-on"
              size={20}
              color="#FF9800"
              style={styles.tipIcon}
            />
            <View style={styles.tipsContent}>
              <Text style={styles.tipsTitle}>Tips for Better Sales:</Text>
              <Text style={styles.tipsText}>• Add clear, well-lit photos</Text>
              <Text style={styles.tipsText}>• Mention if organic or certified</Text>
              <Text style={styles.tipsText}>• Specify harvest date for freshness</Text>
              <Text style={styles.tipsText}>• Competitive pricing attracts more buyers</Text>
            </View>
          </View>
        </View>
      </ScrollView>
    </SafeAreaView>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#f8f9fa',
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
  placeholder: {
    width: 34,
  },
  form: {
    padding: 20,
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
    padding: Platform.OS === 'ios' ? 12 : 10,
    fontSize: 16,
    borderWidth: 1,
    borderColor: '#ddd',
  },
  textArea: {
    height: 100,
    textAlignVertical: 'top',
  },
  photoSection: {
    backgroundColor: '#fff',
    borderRadius: 8,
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
  categoryScroll: {
    flexDirection: 'row',
    marginBottom: 10,
  },
  categoryButton: {
    paddingHorizontal: 16,
    paddingVertical: 10,
    backgroundColor: '#f5f5f5',
    borderRadius: 20,
    marginRight: 10,
    borderWidth: 1,
    borderColor: '#ddd',
  },
  selectedCategoryButton: {
    backgroundColor: '#2E7D32',
    borderColor: '#2E7D32',
  },
  categoryButtonText: {
    fontSize: 14,
    color: '#333',
  },
  selectedCategoryButtonText: {
    color: '#fff',
    fontWeight: 'bold',
  },
  unitScroll: {
    flexDirection: 'row',
    marginBottom: 10,
  },
  unitButton: {
    paddingHorizontal: 12,
    paddingVertical: 8,
    backgroundColor: '#f5f5f5',
    borderRadius: 15,
    marginRight: 8,
    borderWidth: 1,
    borderColor: '#ddd',
  },
  selectedUnitButton: {
    backgroundColor: '#2E7D32',
    borderColor: '#2E7D32',
  },
  unitButtonText: {
    fontSize: 13,
    color: '#333',
  },
  selectedUnitButtonText: {
    color: '#fff',
    fontWeight: 'bold',
  },
  row: {
    flexDirection: 'row',
    justifyContent: 'space-between',
  },
  submitButton: {
    backgroundColor: '#2E7D32',
    borderRadius: 8,
    padding: 16,
    alignItems: 'center',
    marginTop: 20,
    marginBottom: 30,
  },
  submitButtonDisabled: {
    backgroundColor: '#a5d6a7',
  },
  submitButtonText: {
    color: '#fff',
    fontSize: 16,
    fontWeight: 'bold',
  },
  tipsContainer: {
    flexDirection: 'row',
    backgroundColor: '#FFF3E0',
    borderRadius: 8,
    padding: 15,
    alignItems: 'flex-start',
  },
  tipIcon: {
    marginRight: 10,
    marginTop: 2,
  },
  tipsContent: {
    flex: 1,
  },
  tipsTitle: {
    fontSize: 14,
    fontWeight: 'bold',
    color: '#5D4037',
    marginBottom: 5,
  },
  tipsText: {
    fontSize: 13,
    color: '#5D4037',
    marginBottom: 2,
  },
});

export default AddCropScreen;
