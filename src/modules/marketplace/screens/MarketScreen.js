import React from 'react';
import { View, Text, StyleSheet, ScrollView, TouchableOpacity } from 'react-native';
import { MaterialCommunityIcons } from '@expo/vector-icons';

export default function MarketScreen() {
  const crops = [
    { id: 1, name: 'Fresh Potatoes', farmer: 'Mama Njuguna', price: 95, quantity: '100kg', location: 'Nyandarua', rating: 4.8 },
    { id: 2, name: 'Quality Maize', farmer: 'John Kimani', price: 120, quantity: '200kg', location: 'Nakuru', rating: 4.9 },
    { id: 3, name: 'Organic Tomatoes', farmer: 'Sarah Otieno', price: 150, quantity: '50kg', location: 'Kirinyaga', rating: 4.7 },
    { id: 4, name: 'Hass Avocados', farmer: 'Peter Kariuki', price: 80, quantity: '300kg', location: 'Murang\'a', rating: 4.6 },
  ];

  return (
    <ScrollView style={styles.container}>
      <View style={styles.header}>
        <Text style={styles.title}>Fresh Market 🛒</Text>
        <Text style={styles.subtitle}>Buy directly from Kenyan farmers</Text>
      </View>

      <View style={styles.searchBar}>
        <MaterialCommunityIcons name="magnify" size={24} color="#666" />
        <Text style={styles.searchPlaceholder}>Search crops, farmers, locations...</Text>
      </View>

      <ScrollView horizontal showsHorizontalScrollIndicator={false} style={styles.filters}>
        {['All Crops', 'Potatoes', 'Maize', 'Tomatoes', 'Avocados', 'Near Me', 'Organic'].map((filter) => (
          <TouchableOpacity key={filter} style={styles.filterPill}>
            <Text style={styles.filterText}>{filter}</Text>
          </TouchableOpacity>
        ))}
      </ScrollView>

      <Text style={styles.sectionTitle}>Available Crops Today</Text>
      
      {crops.map((crop) => (
        <TouchableOpacity key={crop.id} style={styles.cropCard}>
          <View style={styles.cropHeader}>
            <View style={styles.cropIcon}>
              <Text style={styles.emoji}>🥔</Text>
            </View>
            <View style={styles.cropInfo}>
              <Text style={styles.cropName}>{crop.name}</Text>
              <Text style={styles.farmerName}>by {crop.farmer}</Text>
            </View>
            <View style={styles.rating}>
              <MaterialCommunityIcons name="star" size={16} color="#FFD700" />
              <Text style={styles.ratingText}>{crop.rating}</Text>
            </View>
          </View>
          
          <View style={styles.cropDetails}>
            <View style={styles.detailItem}>
              <MaterialCommunityIcons name="weight" size={18} color="#666" />
              <Text style={styles.detailText}>{crop.quantity}</Text>
            </View>
            <View style={styles.detailItem}>
              <MaterialCommunityIcons name="cash" size={18} color="#666" />
              <Text style={styles.detailText}>KSh {crop.price}/kg</Text>
            </View>
            <View style={styles.detailItem}>
              <MaterialCommunityIcons name="map-marker" size={18} color="#666" />
              <Text style={styles.detailText}>{crop.location}</Text>
            </View>
          </View>
          
          <TouchableOpacity style={styles.buyButton}>
            <Text style={styles.buyButtonText}>BUY NOW</Text>
          </TouchableOpacity>
        </TouchableOpacity>
      ))}

      <View style={styles.statsCard}>
        <Text style={styles.statsTitle}>Market Stats</Text>
        <View style={styles.statsRow}>
          <View style={styles.stat}>
            <Text style={styles.statNumber}>1,245</Text>
            <Text style={styles.statLabel}>Crops Available</Text>
          </View>
          <View style={styles.stat}>
            <Text style={styles.statNumber}>542</Text>
            <Text style={styles.statLabel}>Active Farmers</Text>
          </View>
          <View style={styles.stat}>
            <Text style={styles.statNumber}>89%</Text>
            <Text style={styles.statLabel}>Satisfied Buyers</Text>
          </View>
        </View>
      </View>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#F5F5F5',
    padding: 16,
  },
  header: {
    marginBottom: 20,
  },
  title: {
    fontSize: 28,
    fontWeight: 'bold',
    color: '#333',
  },
  subtitle: {
    fontSize: 16,
    color: '#666',
    marginTop: 5,
  },
  searchBar: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: 'white',
    padding: 15,
    borderRadius: 10,
    marginBottom: 15,
  },
  searchPlaceholder: {
    marginLeft: 10,
    color: '#999',
    fontSize: 16,
  },
  filters: {
    marginBottom: 20,
  },
  filterPill: {
    backgroundColor: 'white',
    paddingHorizontal: 20,
    paddingVertical: 10,
    borderRadius: 20,
    marginRight: 10,
  },
  filterText: {
    color: '#333',
    fontWeight: '600',
  },
  sectionTitle: {
    fontSize: 20,
    fontWeight: 'bold',
    color: '#333',
    marginBottom: 15,
  },
  cropCard: {
    backgroundColor: 'white',
    borderRadius: 12,
    padding: 16,
    marginBottom: 15,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 3,
  },
  cropHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 15,
  },
  cropIcon: {
    width: 50,
    height: 50,
    borderRadius: 25,
    backgroundColor: '#E8F5E9',
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: 15,
  },
  emoji: {
    fontSize: 24,
  },
  cropInfo: {
    flex: 1,
  },
  cropName: {
    fontSize: 18,
    fontWeight: 'bold',
    color: '#333',
  },
  farmerName: {
    fontSize: 14,
    color: '#666',
    marginTop: 2,
  },
  rating: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#FFF9C4',
    paddingHorizontal: 10,
    paddingVertical: 5,
    borderRadius: 10,
  },
  ratingText: {
    marginLeft: 5,
    fontWeight: 'bold',
    color: '#333',
  },
  cropDetails: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginBottom: 15,
    paddingHorizontal: 5,
  },
  detailItem: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  detailText: {
    marginLeft: 5,
    color: '#333',
  },
  buyButton: {
    backgroundColor: '#4CAF50',
    paddingVertical: 12,
    borderRadius: 8,
    alignItems: 'center',
  },
  buyButtonText: {
    color: 'white',
    fontWeight: 'bold',
    fontSize: 16,
  },
  statsCard: {
    backgroundColor: '#2E7D32',
    borderRadius: 12,
    padding: 20,
    marginTop: 10,
  },
  statsTitle: {
    fontSize: 20,
    fontWeight: 'bold',
    color: 'white',
    marginBottom: 15,
  },
  statsRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
  },
  stat: {
    alignItems: 'center',
  },
  statNumber: {
    fontSize: 24,
    fontWeight: 'bold',
    color: 'white',
  },
  statLabel: {
    fontSize: 12,
    color: 'rgba(255,255,255,0.8)',
    marginTop: 5,
  },
});
