import React from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  Image,
  Dimensions,
} from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import MaterialCommunityIcons from 'react-native-vector-icons/MaterialCommunityIcons';

const { width } = Dimensions.get('window');

const ExpertsScreen = ({ navigation }) => {
  const insets = useSafeAreaInsets();

  const experts = [
    {
      id: '1',
      name: 'Dr. Jane Mwangi',
      specialization: 'Crop Pathology',
      organization: 'Kenya Agricultural Research Institute',
      experience: '15 years',
      rating: 4.8,
      consultationFee: 2000,
      available: true,
      languages: ['English', 'Kiswahili'],
    },
    {
      id: '2',
      name: 'Prof. David Omondi',
      specialization: 'Soil Science',
      organization: 'University of Nairobi',
      experience: '20 years',
      rating: 4.9,
      consultationFee: 2500,
      available: true,
      languages: ['English', 'Kiswahili', 'Luo'],
    },
    {
      id: '3',
      name: 'Engineer Susan Kariuki',
      specialization: 'Irrigation Systems',
      organization: 'FarmTech Solutions',
      experience: '12 years',
      rating: 4.7,
      consultationFee: 1800,
      available: false,
      languages: ['English', 'Kiswahili'],
    },
    {
      id: '4',
      name: 'Agronomist Peter Njoroge',
      specialization: 'Organic Farming',
      organization: 'Green Fields Co-op',
      experience: '18 years',
      rating: 4.6,
      consultationFee: 1500,
      available: true,
      languages: ['English', 'Kikuyu'],
    },
    {
      id: '5',
      name: 'Dr. Amina Hassan',
      specialization: 'Livestock Integration',
      organization: 'Ministry of Agriculture',
      experience: '14 years',
      rating: 4.8,
      consultationFee: 2200,
      available: true,
      languages: ['English', 'Kiswahili', 'Somali'],
    },
  ];

  const renderExpertCard = (expert) => (
    <View key={expert.id} style={styles.expertCard}>
      <View style={styles.expertHeader}>
        <View style={styles.expertAvatar}>
          <MaterialCommunityIcons name="account-tie" size={32} color="#666" />
        </View>
        <View style={styles.expertInfo}>
          <Text style={styles.expertName}>{expert.name}</Text>
          <Text style={styles.expertSpecialization}>{expert.specialization}</Text>
          <Text style={styles.expertOrganization}>{expert.organization}</Text>
        </View>
        <View style={styles.availabilityBadge}>
          <View style={[
            styles.availabilityDot,
            { backgroundColor: expert.available ? '#4CAF50' : '#FF9800' }
          ]} />
          <Text style={styles.availabilityText}>
            {expert.available ? 'Available Now' : 'Busy'}
          </Text>
        </View>
      </View>

      <View style={styles.expertDetails}>
        <View style={styles.detailRow}>
          <View style={styles.detailItem}>
            <MaterialCommunityIcons name="clock-outline" size={16} color="#666" />
            <Text style={styles.detailText}>{expert.experience} experience</Text>
          </View>
          <View style={styles.detailItem}>
            <MaterialCommunityIcons name="star" size={16} color="#FF9800" />
            <Text style={styles.detailText}>{expert.rating}/5.0</Text>
          </View>
          <View style={styles.detailItem}>
            <MaterialCommunityIcons name="cash" size={16} color="#2E7D32" />
            <Text style={styles.detailText}>KSh {expert.consultationFee}</Text>
          </View>
        </View>

        <View style={styles.languagesContainer}>
          <Text style={styles.languagesLabel}>Languages: </Text>
          {expert.languages.map((lang, index) => (
            <View key={index} style={styles.languageTag}>
              <Text style={styles.languageText}>{lang}</Text>
            </View>
          ))}
        </View>

        <View style={styles.actionButtons}>
          <TouchableOpacity style={styles.bookButton}>
            <MaterialCommunityIcons name="calendar" size={18} color="#fff" />
            <Text style={styles.bookButtonText}>Book Consultation</Text>
          </TouchableOpacity>
          <TouchableOpacity style={styles.messageButton}>
            <MaterialCommunityIcons name="message-text" size={18} color="#2E7D32" />
            <Text style={styles.messageButtonText}>Message</Text>
          </TouchableOpacity>
        </View>
      </View>
    </View>
  );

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
        <Text style={styles.headerTitle}>Agricultural Experts</Text>
        <TouchableOpacity style={styles.filterButton}>
          <MaterialCommunityIcons name="filter-variant" size={24} color="#2E7D32" />
        </TouchableOpacity>
      </View>

      {/* Hero Section */}
      <View style={styles.heroSection}>
        <View style={styles.heroContent}>
          <Text style={styles.heroTitle}>Get Expert Farming Advice</Text>
          <Text style={styles.heroSubtitle}>
            Connect with certified agricultural experts for personalized advice
          </Text>
        </View>
        <View style={styles.heroIcon}>
          <MaterialCommunityIcons name="head-lightbulb" size={60} color="#2E7D32" />
        </View>
      </View>

      {/* Quick Stats */}
      <View style={styles.statsContainer}>
        <View style={styles.statCard}>
          <MaterialCommunityIcons name="account-group" size={24} color="#2E7D32" />
          <Text style={styles.statNumber}>{experts.length}</Text>
          <Text style={styles.statLabel}>Experts</Text>
        </View>
        <View style={styles.statDivider} />
        <View style={styles.statCard}>
          <MaterialCommunityIcons name="star-circle" size={24} color="#2E7D32" />
          <Text style={styles.statNumber}>4.8</Text>
          <Text style={styles.statLabel}>Avg Rating</Text>
        </View>
        <View style={styles.statDivider} />
        <View style={styles.statCard}>
          <MaterialCommunityIcons name="clock-check" size={24} color="#2E7D32" />
          <Text style={styles.statNumber}>24/7</Text>
          <Text style={styles.statLabel}>Support</Text>
        </View>
      </View>

      {/* Specializations */}
      <View style={styles.section}>
        <Text style={styles.sectionTitle}>Expert Specializations</Text>
        <ScrollView horizontal showsHorizontalScrollIndicator={false}>
          <View style={styles.specializationsContainer}>
            {['Crop Diseases', 'Soil Testing', 'Irrigation', 'Organic Farming', 'Market Access', 'Climate Smart'].map((spec, index) => (
              <TouchableOpacity key={index} style={styles.specCard}>
                <MaterialCommunityIcons 
                  name={
                    spec === 'Crop Diseases' ? 'leaf' :
                    spec === 'Soil Testing' ? 'earth' :
                    spec === 'Irrigation' ? 'water' :
                    spec === 'Organic Farming' ? 'sprout' :
                    spec === 'Market Access' ? 'chart-line' : 'weather-cloudy'
                  } 
                  size={24} 
                  color="#2E7D32" 
                />
                <Text style={styles.specText}>{spec}</Text>
              </TouchableOpacity>
            ))}
          </View>
        </ScrollView>
      </View>

      {/* Experts List */}
      <ScrollView style={styles.expertsList}>
        <Text style={styles.sectionTitle}>Available Experts</Text>
        {experts.map(renderExpertCard)}
      </ScrollView>

      {/* How it Works */}
      <View style={styles.howItWorks}>
        <Text style={styles.sectionTitle}>How It Works</Text>
        <View style={styles.stepsContainer}>
          {[
            { step: 1, title: 'Choose Expert', desc: 'Select from certified professionals' },
            { step: 2, title: 'Book Session', desc: 'Schedule at your convenience' },
            { step: 3, title: 'Get Advice', desc: 'Video call or in-person consultation' },
          ].map((item) => (
            <View key={item.step} style={styles.stepCard}>
              <View style={styles.stepNumber}>
                <Text style={styles.stepNumberText}>{item.step}</Text>
              </View>
              <Text style={styles.stepTitle}>{item.title}</Text>
              <Text style={styles.stepDesc}>{item.desc}</Text>
            </View>
          ))}
        </View>
      </View>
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
  filterButton: {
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
  statsContainer: {
    flexDirection: 'row',
    backgroundColor: '#fff',
    marginHorizontal: 20,
    marginTop: 20,
    borderRadius: 12,
    padding: 20,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 3,
  },
  statCard: {
    flex: 1,
    alignItems: 'center',
  },
  statDivider: {
    width: 1,
    backgroundColor: '#e0e0e0',
  },
  statNumber: {
    fontSize: 20,
    fontWeight: 'bold',
    color: '#333',
    marginTop: 8,
    marginBottom: 4,
  },
  statLabel: {
    fontSize: 12,
    color: '#666',
  },
  section: {
    marginHorizontal: 20,
    marginTop: 25,
  },
  sectionTitle: {
    fontSize: 18,
    fontWeight: 'bold',
    color: '#333',
    marginBottom: 15,
  },
  specializationsContainer: {
    flexDirection: 'row',
  },
  specCard: {
    backgroundColor: '#fff',
    borderRadius: 10,
    padding: 15,
    marginRight: 10,
    alignItems: 'center',
    minWidth: 100,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 2,
  },
  specText: {
    marginTop: 10,
    fontSize: 12,
    color: '#333',
    fontWeight: '500',
    textAlign: 'center',
  },
  expertsList: {
    paddingHorizontal: 20,
    marginTop: 20,
  },
  expertCard: {
    backgroundColor: '#fff',
    borderRadius: 12,
    marginBottom: 15,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 2,
  },
  expertHeader: {
    flexDirection: 'row',
    padding: 15,
    borderBottomWidth: 1,
    borderBottomColor: '#f0f0f0',
  },
  expertAvatar: {
    width: 50,
    height: 50,
    borderRadius: 25,
    backgroundColor: '#f0f0f0',
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: 15,
  },
  expertInfo: {
    flex: 1,
  },
  expertName: {
    fontSize: 16,
    fontWeight: 'bold',
    color: '#333',
  },
  expertSpecialization: {
    fontSize: 14,
    color: '#2E7D32',
    marginTop: 2,
  },
  expertOrganization: {
    fontSize: 12,
    color: '#666',
    marginTop: 2,
  },
  availabilityBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#f5f5f5',
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 12,
    height: 24,
  },
  availabilityDot: {
    width: 8,
    height: 8,
    borderRadius: 4,
    marginRight: 5,
  },
  availabilityText: {
    fontSize: 11,
    color: '#333',
    fontWeight: '500',
  },
  expertDetails: {
    padding: 15,
  },
  detailRow: {
    flexDirection: 'row',
    marginBottom: 10,
  },
  detailItem: {
    flexDirection: 'row',
    alignItems: 'center',
    marginRight: 20,
  },
  detailText: {
    marginLeft: 6,
    fontSize: 14,
    color: '#666',
  },
  languagesContainer: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    alignItems: 'center',
    marginBottom: 15,
  },
  languagesLabel: {
    fontSize: 14,
    color: '#333',
    marginRight: 10,
  },
  languageTag: {
    backgroundColor: '#E3F2FD',
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 4,
    marginRight: 5,
    marginBottom: 5,
  },
  languageText: {
    fontSize: 12,
    color: '#1976D2',
  },
  actionButtons: {
    flexDirection: 'row',
  },
  bookButton: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#2E7D32',
    paddingHorizontal: 15,
    paddingVertical: 10,
    borderRadius: 8,
    marginRight: 10,
    justifyContent: 'center',
  },
  bookButtonText: {
    marginLeft: 8,
    color: '#fff',
    fontWeight: 'bold',
    fontSize: 14,
  },
  messageButton: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#E8F5E8',
    paddingHorizontal: 15,
    paddingVertical: 10,
    borderRadius: 8,
    justifyContent: 'center',
  },
  messageButtonText: {
    marginLeft: 8,
    color: '#2E7D32',
    fontWeight: 'bold',
    fontSize: 14,
  },
  howItWorks: {
    marginHorizontal: 20,
    marginTop: 20,
    marginBottom: 30,
  },
  stepsContainer: {
    flexDirection: 'row',
    justifyContent: 'space-between',
  },
  stepCard: {
    flex: 1,
    alignItems: 'center',
    backgroundColor: '#fff',
    borderRadius: 10,
    padding: 15,
    marginHorizontal: 5,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 2,
  },
  stepNumber: {
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: '#E8F5E8',
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: 10,
  },
  stepNumberText: {
    fontSize: 18,
    fontWeight: 'bold',
    color: '#2E7D32',
  },
  stepTitle: {
    fontSize: 14,
    fontWeight: 'bold',
    color: '#333',
    marginBottom: 5,
    textAlign: 'center',
  },
  stepDesc: {
    fontSize: 12,
    color: '#666',
    textAlign: 'center',
    lineHeight: 16,
  },
});

export default ExpertsScreen;
