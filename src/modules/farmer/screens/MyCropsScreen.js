import React, { useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  Image,
  Alert,
  Modal,
  TextInput,
  KeyboardAvoidingView,
  Platform,
  TouchableWithoutFeedback,
  Keyboard,
} from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import MaterialCommunityIcons from 'react-native-vector-icons/MaterialCommunityIcons';
import { useDispatch, useSelector } from 'react-redux';
import { updateCrop, deleteCrop } from '../../../redux/slices/cropSlice';
import { formatDateDisplay } from '../../../utils/dateFormatter';

const MyCropsScreen = ({ navigation }) => {
  const dispatch = useDispatch();
  const insets = useSafeAreaInsets();
  
  const cropsState = useSelector((state) => state.crops);
  const crops = cropsState?.items || [];
  const totalValue = cropsState?.totalValue || 0;

  // State for edit modal
  const [editModalVisible, setEditModalVisible] = useState(false);
  const [editingCrop, setEditingCrop] = useState(null);
  const [editForm, setEditForm] = useState({
    cropName: '',
    quantity: '',
    price: '',
    description: '',
  });

  const handleEditCrop = (crop) => {
    setEditingCrop(crop);
    setEditForm({
      cropName: crop.cropName || '',
      quantity: crop.quantity?.toString() || '',
      price: crop.price?.toString() || '',
      description: crop.description || '',
    });
    setEditModalVisible(true);
  };

  const handleSaveEdit = () => {
    if (!editForm.cropName || !editForm.quantity || !editForm.price) {
      Alert.alert('Error', 'Please fill in required fields');
      return;
    }

    const updatedCrop = {
      id: editingCrop.id,
      cropName: editForm.cropName,
      quantity: parseFloat(editForm.quantity),
      price: parseFloat(editForm.price),
      description: editForm.description,
    };

    dispatch(updateCrop(updatedCrop));
    setEditModalVisible(false);
    Alert.alert('Success', 'Crop updated successfully!');
  };

  const handleDeleteCrop = (cropId, cropName) => {
    Alert.alert(
      'Delete Crop',
      `Are you sure you want to delete ${cropName}?`,
      [
        { text: 'Cancel', style: 'cancel' },
        {
          text: 'Delete',
          style: 'destructive',
          onPress: () => dispatch(deleteCrop(cropId)),
        },
      ]
    );
  };

  const handleAddMoreCrops = () => {
    navigation.navigate('Sell');
  };

  return (
    <View style={[styles.container, { paddingTop: insets.top }]}>
      {/* Header */}
      <View style={styles.header}>
        <TouchableOpacity
          onPress={() => navigation.goBack()}
          style={styles.backButton}
        >
          <MaterialCommunityIcons name="arrow-left" size={24} color="#333" />
        </TouchableOpacity>
        <Text style={styles.headerTitle}>My Crops</Text>
        <TouchableOpacity
          style={styles.addButton}
          onPress={handleAddMoreCrops}
        >
          <MaterialCommunityIcons name="plus" size={24} color="#2E7D32" />
        </TouchableOpacity>
      </View>

      {/* Summary Stats */}
      <View style={styles.summaryCard}>
        <View style={styles.summaryItem}>
          <MaterialCommunityIcons name="sprout" size={24} color="#2E7D32" />
          <Text style={styles.summaryNumber}>{crops.length}</Text>
          <Text style={styles.summaryLabel}>Active Listings</Text>
        </View>
        <View style={styles.summaryDivider} />
        <View style={styles.summaryItem}>
          <MaterialCommunityIcons name="cash-multiple" size={24} color="#2E7D32" />
          <Text style={styles.summaryNumber}>KSh {totalValue.toLocaleString()}</Text>
          <Text style={styles.summaryLabel}>Total Value</Text>
        </View>
      </View>

      {/* Crop List */}
      <ScrollView style={styles.scrollView} showsVerticalScrollIndicator={false}>
        {crops.length === 0 ? (
          <View style={styles.emptyState}>
            <MaterialCommunityIcons name="sprout-outline" size={80} color="#CCCCCC" />
            <Text style={styles.emptyStateTitle}>No Crops Listed</Text>
            <Text style={styles.emptyStateText}>
              You haven't listed any crops yet. Start selling by adding your first crop!
            </Text>
            <TouchableOpacity
              style={styles.emptyStateButton}
              onPress={handleAddMoreCrops}
            >
              <Text style={styles.emptyStateButtonText}>Add Your First Crop</Text>
            </TouchableOpacity>
          </View>
        ) : (
          <View style={styles.cropList}>
            {crops.map((crop) => (
              <View key={crop.id} style={styles.cropCard}>
                {/* Crop Image */}
                <View style={styles.cropImageContainer}>
                  {crop.image ? (
                    <Image source={{ uri: crop.image }} style={styles.cropImage} />
                  ) : (
                    <View style={styles.cropImagePlaceholder}>
                      <MaterialCommunityIcons name="image" size={40} color="#CCCCCC" />
                    </View>
                  )}
                  <View style={styles.cropStatus}>
                    <View style={[styles.statusDot, { backgroundColor: crop.status === 'active' ? '#4CAF50' : '#FF9800' }]} />
                    <Text style={styles.statusText}>
                      {crop.status === 'active' ? 'Active' : 'Pending'}
                    </Text>
                  </View>
                </View>

                {/* Crop Details */}
                <View style={styles.cropDetails}>
                  <View style={styles.cropHeader}>
                    <View>
                      <Text style={styles.cropName}>{crop.cropName || 'Unnamed Crop'}</Text>
                      <Text style={styles.cropCategory}>{crop.category || 'Unknown'} • {crop.grade || 'N/A'}</Text>
                    </View>
                    <Text style={styles.cropPrice}>KSh {crop.price || 0}/{crop.unit || 'unit'}</Text>
                  </View>

                  <View style={styles.cropInfoRow}>
                    <View style={styles.cropInfoItem}>
                      <MaterialCommunityIcons name="scale" size={16} color="#666" />
                      <Text style={styles.cropInfoText}>
                        {crop.quantity || 0} {crop.unit || 'unit'}
                      </Text>
                    </View>
                    <View style={styles.cropInfoItem}>
                      <MaterialCommunityIcons name="map-marker" size={16} color="#666" />
                      <Text style={styles.cropInfoText}>{crop.county || 'Unknown'}</Text>
                    </View>
                  </View>

                  {crop.description ? (
                    <Text style={styles.cropDescription} numberOfLines={2}>
                      {crop.description}
                    </Text>
                  ) : null}

                  <View style={styles.cropFooter}>
                    <Text style={styles.cropDate}>
                      Added {crop.dateAdded ? formatDateDisplay(crop.dateAdded) : 'Recently'}
                    </Text>
                    <View style={styles.cropActions}>
                      <TouchableOpacity
                        style={[styles.actionButton, styles.editButton]}
                        onPress={() => handleEditCrop(crop)}
                      >
                        <MaterialCommunityIcons name="pencil" size={18} color="#2E7D32" />
                        <Text style={styles.editButtonText}>Edit</Text>
                      </TouchableOpacity>
                      <TouchableOpacity
                        style={[styles.actionButton, styles.deleteButton]}
                        onPress={() => handleDeleteCrop(crop.id, crop.cropName || 'this crop')}
                      >
                        <MaterialCommunityIcons name="delete" size={18} color="#D32F2F" />
                        <Text style={styles.deleteButtonText}>Delete</Text>
                      </TouchableOpacity>
                    </View>
                  </View>
                </View>
              </View>
            ))}
          </View>
        )}
      </ScrollView>

      {/* Edit Modal with Keyboard Handling */}
      <Modal
        animationType="slide"
        transparent={true}
        visible={editModalVisible}
        onRequestClose={() => setEditModalVisible(false)}
      >
        <TouchableWithoutFeedback onPress={Keyboard.dismiss}>
          <KeyboardAvoidingView 
            style={styles.modalOverlay}
            behavior={Platform.OS === "ios" ? "padding" : "height"}
            keyboardVerticalOffset={Platform.OS === "ios" ? 0 : 20}
          >
            <View style={styles.modalContent}>
              <View style={styles.modalHeader}>
                <Text style={styles.modalTitle}>Edit Crop</Text>
                <TouchableOpacity 
                  onPress={() => {
                    Keyboard.dismiss();
                    setEditModalVisible(false);
                  }}
                >
                  <MaterialCommunityIcons name="close" size={24} color="#333" />
                </TouchableOpacity>
              </View>

              <ScrollView 
                style={styles.modalForm}
                showsVerticalScrollIndicator={false}
                keyboardShouldPersistTaps="handled"
              >
                <View style={styles.formGroup}>
                  <Text style={styles.label}>Crop Name *</Text>
                  <TextInput
                    style={styles.input}
                    value={editForm.cropName}
                    onChangeText={(text) => setEditForm({...editForm, cropName: text})}
                    placeholder="Crop name"
                    returnKeyType="next"
                    onSubmitEditing={() => {
                      // Focus next field if needed
                    }}
                  />
                </View>

                <View style={styles.row}>
                  <View style={[styles.formGroup, { flex: 1, marginRight: 10 }]}>
                    <Text style={styles.label}>Quantity *</Text>
                    <TextInput
                      style={styles.input}
                      value={editForm.quantity}
                      onChangeText={(text) => setEditForm({...editForm, quantity: text})}
                      placeholder="Quantity"
                      keyboardType="numeric"
                      returnKeyType="next"
                    />
                  </View>
                  <View style={[styles.formGroup, { flex: 1 }]}>
                    <Text style={styles.label}>Price (KES) *</Text>
                    <TextInput
                      style={styles.input}
                      value={editForm.price}
                      onChangeText={(text) => setEditForm({...editForm, price: text})}
                      placeholder="Price"
                      keyboardType="numeric"
                      returnKeyType="done"
                    />
                  </View>
                </View>

                <View style={styles.formGroup}>
                  <Text style={styles.label}>Description</Text>
                  <TextInput
                    style={[styles.input, styles.textArea]}
                    value={editForm.description}
                    onChangeText={(text) => setEditForm({...editForm, description: text})}
                    placeholder="Description"
                    multiline
                    numberOfLines={3}
                    blurOnSubmit={true}
                  />
                </View>

                <View style={styles.modalButtons}>
                  <TouchableOpacity 
                    style={[styles.modalButton, styles.cancelButton]}
                    onPress={() => {
                      Keyboard.dismiss();
                      setEditModalVisible(false);
                    }}
                  >
                    <Text style={styles.cancelButtonText}>Cancel</Text>
                  </TouchableOpacity>
                  <TouchableOpacity 
                    style={[styles.modalButton, styles.saveButton]}
                    onPress={handleSaveEdit}
                  >
                    <Text style={styles.saveButtonText}>Save Changes</Text>
                  </TouchableOpacity>
                </View>
              </ScrollView>
            </View>
          </KeyboardAvoidingView>
        </TouchableWithoutFeedback>
      </Modal>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#F5F5F5',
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
  addButton: {
    padding: 5,
  },
  summaryCard: {
    flexDirection: 'row',
    backgroundColor: '#fff',
    margin: 20,
    borderRadius: 12,
    padding: 20,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 3,
  },
  summaryItem: {
    flex: 1,
    alignItems: 'center',
  },
  summaryDivider: {
    width: 1,
    backgroundColor: '#e0e0e0',
  },
  summaryNumber: {
    fontSize: 20,
    fontWeight: 'bold',
    color: '#333',
    marginTop: 8,
    marginBottom: 4,
  },
  summaryLabel: {
    fontSize: 12,
    color: '#666',
  },
  scrollView: {
    flex: 1,
  },
  emptyState: {
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: 40,
    paddingVertical: 60,
  },
  emptyStateTitle: {
    fontSize: 24,
    fontWeight: 'bold',
    color: '#666',
    marginTop: 20,
    marginBottom: 10,
  },
  emptyStateText: {
    fontSize: 16,
    color: '#888',
    textAlign: 'center',
    lineHeight: 24,
    marginBottom: 30,
  },
  emptyStateButton: {
    backgroundColor: '#2E7D32',
    paddingHorizontal: 30,
    paddingVertical: 15,
    borderRadius: 8,
  },
  emptyStateButtonText: {
    color: '#fff',
    fontSize: 16,
    fontWeight: 'bold',
  },
  cropList: {
    paddingHorizontal: 20,
    paddingBottom: 20,
  },
  cropCard: {
    backgroundColor: '#fff',
    borderRadius: 12,
    marginBottom: 15,
    overflow: 'hidden',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 2,
  },
  cropImageContainer: {
    position: 'relative',
    height: 160,
  },
  cropImage: {
    width: '100%',
    height: '100%',
  },
  cropImagePlaceholder: {
    width: '100%',
    height: '100%',
    backgroundColor: '#F5F5F5',
    justifyContent: 'center',
    alignItems: 'center',
  },
  cropStatus: {
    position: 'absolute',
    top: 10,
    left: 10,
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: 'rgba(255, 255, 255, 0.9)',
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 12,
  },
  statusDot: {
    width: 8,
    height: 8,
    borderRadius: 4,
    marginRight: 4,
  },
  statusText: {
    fontSize: 12,
    color: '#333',
    fontWeight: '500',
  },
  cropDetails: {
    padding: 15,
  },
  cropHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
    marginBottom: 10,
  },
  cropName: {
    fontSize: 18,
    fontWeight: 'bold',
    color: '#333',
  },
  cropCategory: {
    fontSize: 14,
    color: '#666',
    marginTop: 2,
  },
  cropPrice: {
    fontSize: 18,
    fontWeight: 'bold',
    color: '#2E7D32',
  },
  cropInfoRow: {
    flexDirection: 'row',
    marginBottom: 10,
  },
  cropInfoItem: {
    flexDirection: 'row',
    alignItems: 'center',
    marginRight: 20,
  },
  cropInfoText: {
    marginLeft: 6,
    fontSize: 14,
    color: '#666',
  },
  cropDescription: {
    fontSize: 14,
    color: '#666',
    lineHeight: 20,
    marginBottom: 10,
  },
  cropFooter: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingTop: 10,
    borderTopWidth: 1,
    borderTopColor: '#F0F0F0',
  },
  cropDate: {
    fontSize: 12,
    color: '#888',
  },
  cropActions: {
    flexDirection: 'row',
  },
  actionButton: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 6,
    marginLeft: 10,
  },
  editButton: {
    backgroundColor: '#E8F5E8',
  },
  deleteButton: {
    backgroundColor: '#FFEBEE',
  },
  editButtonText: {
    marginLeft: 4,
    color: '#2E7D32',
    fontSize: 12,
    fontWeight: '500',
  },
  deleteButtonText: {
    marginLeft: 4,
    color: '#D32F2F',
    fontSize: 12,
    fontWeight: '500',
  },
  // Modal styles
  modalOverlay: {
    flex: 1,
    backgroundColor: 'rgba(0, 0, 0, 0.5)',
    justifyContent: 'flex-end',
  },
  modalContent: {
    backgroundColor: 'white',
    borderTopLeftRadius: 20,
    borderTopRightRadius: 20,
    maxHeight: '90%',
  },
  modalHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    padding: 20,
    borderBottomWidth: 1,
    borderBottomColor: '#f0f0f0',
  },
  modalTitle: {
    fontSize: 20,
    fontWeight: 'bold',
    color: '#333',
  },
  modalForm: {
    paddingHorizontal: 20,
    paddingBottom: 30,
    maxHeight: 400,
  },
  formGroup: {
    marginBottom: 15,
  },
  label: {
    fontSize: 14,
    fontWeight: '500',
    color: '#333',
    marginBottom: 5,
  },
  input: {
    backgroundColor: '#f9f9f9',
    borderWidth: 1,
    borderColor: '#ddd',
    borderRadius: 8,
    padding: 12,
    fontSize: 16,
  },
  textArea: {
    height: 80,
    textAlignVertical: 'top',
  },
  row: {
    flexDirection: 'row',
  },
  modalButtons: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginTop: 20,
    marginBottom: 20,
  },
  modalButton: {
    flex: 1,
    padding: 15,
    borderRadius: 8,
    alignItems: 'center',
    marginHorizontal: 5,
  },
  cancelButton: {
    backgroundColor: '#f5f5f5',
  },
  saveButton: {
    backgroundColor: '#2E7D32',
  },
  cancelButtonText: {
    color: '#666',
    fontWeight: 'bold',
    fontSize: 16,
  },
  saveButtonText: {
    color: 'white',
    fontWeight: 'bold',
    fontSize: 16,
  },
});

export default MyCropsScreen;
