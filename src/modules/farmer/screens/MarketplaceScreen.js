import React, { useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  Image,
  TextInput,
  FlatList,
  Dimensions,
} from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import MaterialCommunityIcons from 'react-native-vector-icons/MaterialCommunityIcons';
import { useSelector } from 'react-redux';

const { width } = Dimensions.get('window');

const MarketplaceScreen = ({ navigation }) => {
  const insets = useSafeAreaInsets();
  const user = useSelector((state) => state.user);
  const marketplace = useSelector((state) => state.marketplace);
  const allCrops = useSelector((state) => state.crops.items) || [];

  const [searchQuery, setSearchQuery] = useState('');
  const [selectedCategory, setSelectedCategory] = useState('All');
  const [sortBy, setSortBy] = useState('recent');

  // Categories for filtering
  const categories = ['All', 'Cereals', 'Vegetables', 'Fruits', 'Legumes', 'Tubers', 'Spices'];

  // Sample crops for marketplace (in real app, these would be from other farmers)
  const sampleCrops = [
    {
      id: '100',
      farmerName: 'John Kamau',
      farmerRating: 4.5,
      cropName: 'Maize',
      category: 'Cereals',
      quantity: 500,
      unit: 'kg',
      price: 48,
      grade: 'A',
      county: 'Kiambu',
      description: 'High quality maize from my farm. Organic, no pesticides.',
      image: null,
      dateListed: '2024-12-14',
    },
    {
      id: '101',
      farmerName: 'Jane Wanjiku',
      farmerRating: 4.8,
      cropName: 'Tomatoes',
      category: 'Vegetables',
      quantity: 200,
      unit: 'kg',
      price: 75,
      grade: 'A',
      county: 'Nakuru',
      description: 'Fresh, ripe tomatoes from greenhouse farming.',
      image: null,
      dateListed: '2024-12-13',
    },
    {
      id: '102',
      farmerName: 'Peter Omollo',
      farmerRating: 4.2,
      cropName: 'Avocado',
      category: 'Fruits',
      quantity: 300,
      unit: 'pieces',
      price: 25,
      grade: 'B',
      county: 'Muranga',
      description: 'Hass avocados, ready for export quality.',
      image: null,
      dateListed: '2024-12-12',
    },
    {
      id: '103',
      farmerName: 'Mary Atieno',
      farmerRating: 4.7,
      cropName: 'Beans',
      category: 'Legumes',
      quantity: 150,
      unit: 'kg',
      price: 115,
      grade: 'A',
      county: 'Kisii',
      description: 'Organic beans, well sorted and clean.',
      image: null,
      dateListed: '2024-12-11',
    },
    {
      id: '104',
      farmerName: 'David Kiprop',
      farmerRating: 4.3,
      cropName: 'Potatoes',
      category: 'Tubers',
      quantity: 1000,
      unit: 'kg',
      price: 38,
      grade: 'A',
      county: 'Elgeyo-Marakwet',
      description: 'Fresh potatoes from highland farms.',
      image: null,
      dateListed: '2024-12-10',
    },
    {
      id: '105',
      farmerName: 'Grace Mwende',
      farmerRating: 4.9,
      cropName: 'Kale',
      category: 'Vegetables',
      quantity: 50,
      unit: 'bunches',
      price: 18,
      grade: 'A',
      county: 'Nairobi',
      description: 'Fresh organic kale, harvested daily.',
      image: null,
      dateListed: '2024-12-09',
    },
  ];

  // Combine user's crops and sample crops
  const marketplaceCrops = [...allCrops, ...sampleCrops];

  // Filter crops based on search and category
  const filteredCrops = marketplaceCrops.filter(crop => {
    const matchesSearch = crop.cropName?.toLowerCase().includes(searchQuery.toLowerCase()) ||
                         crop.description?.toLowerCase().includes(searchQuery.toLowerCase()) ||
                         crop.county?.toLowerCase().includes(searchQuery.toLowerCase());
    const matchesCategory = selectedCategory === 'All' || crop.category === selectedCategory;
    return matchesSearch && matchesCategory;
  });

  // Sort crops
  const sortedCrops = [...filteredCrops].sort((a, b) => {
    if (sortBy === 'price-low') return a.price - b.price;
    if (sortBy === 'price-high') return b.price - a.price;
    if (sortBy === 'recent') return new Date(b.dateListed) - new Date(a.dateListed);
    return 0;
  });

  const renderCropItem = ({ item }) => (
    <TouchableOpacity style={styles.cropCard}>
      <View style={styles.cropHeader}>
        <View style={styles.farmerInfo}>
          <View style={styles.farmerAvatar}>
            <MaterialCommunityIcons name="account" size={24} color="#666" />
          </View>
          <View>
            <Text style={styles.farmerName}>{item.farmerName || 'Local Farmer'}</Text>
            <View style={styles.ratingContainer}>
              <MaterialCommunityIcons name="star" size={14} color="#FF9800" />
              <Text style={styles.ratingText}>{item.farmerRating || 4.0}</Text>
              <Text style={styles.countyText}>• {item.county || 'Unknown'}</Text>
            </View>
          </View>
        </View>
        <View style={styles.priceTag}>
          <Text style={styles.priceText}>KSh {item.price}/{item.unit}</Text>
        </View>
      </View>

      <View style={styles.cropDetails}>
        <Text style={styles.cropName}>{item.cropName}</Text>
        <View style={styles.cropMeta}>
          <View style={styles.metaItem}>
            <MaterialCommunityIcons name="scale" size={16} color="#666" />
            <Text style={styles.metaText}>{item.quantity} {item.unit}</Text>
          </View>
          <View style={styles.metaItem}>
            <MaterialCommunityIcons name="certificate" size={16} color="#666" />
            <Text style={styles.metaText}>Grade {item.grade || 'A'}</Text>
          </View>
          <View style={styles.metaItem}>
            <MaterialCommunityIcons name="sprout" size={16} color="#666" />
            <Text style={styles.metaText}>{item.category}</Text>
          </View>
        </View>

        {item.description && (
          <Text style={styles.cropDescription} numberOfLines={2}>
            {item.description}
          </Text>
        )}

        <View style={styles.cropActions}>
          <TouchableOpacity style={styles.messageButton}>
            <MaterialCommunityIcons name="message-text" size={18} color="#2E7D32" />
            <Text style={styles.messageButtonText}>Message</Text>
          </TouchableOpacity>
          <TouchableOpacity style={styles.callButton}>
            <MaterialCommunityIcons name="phone" size={18} color="#fff" />
            <Text style={styles.callButtonText}>Call</Text>
          </TouchableOpacity>
          <TouchableOpacity style={styles.viewButton}>
            <Text style={styles.viewButtonText}>View Details</Text>
          </TouchableOpacity>
        </View>
      </View>
    </TouchableOpacity>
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
        <Text style={styles.headerTitle}>Marketplace</Text>
        <TouchableOpacity style={styles.cartButton}>
          <MaterialCommunityIcons name="cart" size={24} color="#2E7D32" />
          <View style={styles.cartBadge}>
            <Text style={styles.cartBadgeText}>3</Text>
          </View>
        </TouchableOpacity>
      </View>

      {/* Search Bar */}
      <View style={styles.searchContainer}>
        <View style={styles.searchBar}>
          <MaterialCommunityIcons name="magnify" size={20} color="#666" />
          <TextInput
            style={styles.searchInput}
            placeholder="Search crops, farmers, locations..."
            value={searchQuery}
            onChangeText={setSearchQuery}
          />
          {searchQuery.length > 0 && (
            <TouchableOpacity onPress={() => setSearchQuery('')}>
              <MaterialCommunityIcons name="close-circle" size={20} color="#999" />
            </TouchableOpacity>
          )}
        </View>
      </View>

      {/* Category Filter */}
      <ScrollView horizontal showsHorizontalScrollIndicator={false} style={styles.categoryScroll}>
        {categories.map((category) => (
          <TouchableOpacity
            key={category}
            style={[
              styles.categoryButton,
              selectedCategory === category && styles.selectedCategoryButton,
            ]}
            onPress={() => setSelectedCategory(category)}
          >
            <Text
              style={[
                styles.categoryButtonText,
                selectedCategory === category && styles.selectedCategoryButtonText,
              ]}
            >
              {category}
            </Text>
          </TouchableOpacity>
        ))}
      </ScrollView>

      {/* Sort Options */}
      <View style={styles.sortContainer}>
        <Text style={styles.sortLabel}>Sort by:</Text>
        <View style={styles.sortButtons}>
          {['recent', 'price-low', 'price-high'].map((sortOption) => (
            <TouchableOpacity
              key={sortOption}
              style={[
                styles.sortButton,
                sortBy === sortOption && styles.activeSortButton,
              ]}
              onPress={() => setSortBy(sortOption)}
            >
              <Text
                style={[
                  styles.sortButtonText,
                  sortBy === sortOption && styles.activeSortButtonText,
                ]}
              >
                {sortOption === 'recent' ? 'Most Recent' : 
                 sortOption === 'price-low' ? 'Price: Low to High' : 'Price: High to Low'}
              </Text>
            </TouchableOpacity>
          ))}
        </View>
      </View>

      {/* Results Count */}
      <View style={styles.resultsContainer}>
        <Text style={styles.resultsText}>
          {sortedCrops.length} crops available
          {searchQuery ? ` for "${searchQuery}"` : ''}
          {selectedCategory !== 'All' ? ` in ${selectedCategory}` : ''}
        </Text>
      </View>

      {/* Crops List */}
      <FlatList
        data={sortedCrops}
        renderItem={renderCropItem}
        keyExtractor={(item) => item.id}
        contentContainerStyle={styles.listContainer}
        showsVerticalScrollIndicator={false}
        ListEmptyComponent={
          <View style={styles.emptyState}>
            <MaterialCommunityIcons name="store-off" size={80} color="#CCCCCC" />
            <Text style={styles.emptyStateTitle}>No crops found</Text>
            <Text style={styles.emptyStateText}>
              Try changing your search or filters
            </Text>
          </View>
        }
      />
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
  cartButton: {
    padding: 5,
    position: 'relative',
  },
  cartBadge: {
    position: 'absolute',
    top: -5,
    right: -5,
    backgroundColor: '#FF4444',
    borderRadius: 10,
    width: 18,
    height: 18,
    justifyContent: 'center',
    alignItems: 'center',
  },
  cartBadgeText: {
    color: '#fff',
    fontSize: 10,
    fontWeight: 'bold',
  },
  searchContainer: {
    paddingHorizontal: 20,
    paddingVertical: 15,
    backgroundColor: '#fff',
  },
  searchBar: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#f5f5f5',
    borderRadius: 10,
    paddingHorizontal: 15,
    paddingVertical: 10,
  },
  searchInput: {
    flex: 1,
    marginLeft: 10,
    fontSize: 16,
    color: '#333',
  },
  categoryScroll: {
    paddingHorizontal: 20,
    paddingVertical: 10,
    backgroundColor: '#fff',
    borderBottomWidth: 1,
    borderBottomColor: '#f0f0f0',
  },
  categoryButton: {
    paddingHorizontal: 16,
    paddingVertical: 8,
    backgroundColor: '#f5f5f5',
    borderRadius: 20,
    marginRight: 10,
    borderWidth: 1,
    borderColor: '#e0e0e0',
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
  sortContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 20,
    paddingVertical: 15,
    backgroundColor: '#fff',
    borderBottomWidth: 1,
    borderBottomColor: '#f0f0f0',
  },
  sortLabel: {
    fontSize: 14,
    color: '#666',
    marginRight: 10,
  },
  sortButtons: {
    flexDirection: 'row',
    flex: 1,
  },
  sortButton: {
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 15,
    marginRight: 10,
  },
  activeSortButton: {
    backgroundColor: '#E8F5E8',
  },
  sortButtonText: {
    fontSize: 12,
    color: '#666',
  },
  activeSortButtonText: {
    color: '#2E7D32',
    fontWeight: '500',
  },
  resultsContainer: {
    paddingHorizontal: 20,
    paddingVertical: 10,
    backgroundColor: '#fff',
  },
  resultsText: {
    fontSize: 14,
    color: '#666',
  },
  listContainer: {
    padding: 20,
    paddingBottom: 30,
  },
  cropCard: {
    backgroundColor: '#fff',
    borderRadius: 12,
    marginBottom: 15,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 2,
  },
  cropHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    padding: 15,
    borderBottomWidth: 1,
    borderBottomColor: '#f0f0f0',
  },
  farmerInfo: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  farmerAvatar: {
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: '#f0f0f0',
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: 10,
  },
  farmerName: {
    fontSize: 16,
    fontWeight: '600',
    color: '#333',
  },
  ratingContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    marginTop: 2,
  },
  ratingText: {
    fontSize: 12,
    color: '#666',
    marginLeft: 4,
    marginRight: 8,
  },
  countyText: {
    fontSize: 12,
    color: '#888',
  },
  priceTag: {
    backgroundColor: '#E8F5E8',
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 15,
  },
  priceText: {
    color: '#2E7D32',
    fontSize: 14,
    fontWeight: 'bold',
  },
  cropDetails: {
    padding: 15,
  },
  cropName: {
    fontSize: 18,
    fontWeight: 'bold',
    color: '#333',
    marginBottom: 10,
  },
  cropMeta: {
    flexDirection: 'row',
    marginBottom: 10,
  },
  metaItem: {
    flexDirection: 'row',
    alignItems: 'center',
    marginRight: 20,
  },
  metaText: {
    marginLeft: 6,
    fontSize: 14,
    color: '#666',
  },
  cropDescription: {
    fontSize: 14,
    color: '#666',
    lineHeight: 20,
    marginBottom: 15,
  },
  cropActions: {
    flexDirection: 'row',
    justifyContent: 'space-between',
  },
  messageButton: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#E8F5E8',
    paddingHorizontal: 15,
    paddingVertical: 8,
    borderRadius: 8,
    flex: 1,
    marginRight: 10,
    justifyContent: 'center',
  },
  messageButtonText: {
    marginLeft: 6,
    color: '#2E7D32',
    fontWeight: '500',
  },
  callButton: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#2E7D32',
    paddingHorizontal: 15,
    paddingVertical: 8,
    borderRadius: 8,
    flex: 1,
    marginRight: 10,
    justifyContent: 'center',
  },
  callButtonText: {
    marginLeft: 6,
    color: '#fff',
    fontWeight: '500',
  },
  viewButton: {
    backgroundColor: '#f5f5f5',
    paddingHorizontal: 15,
    paddingVertical: 8,
    borderRadius: 8,
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
  },
  viewButtonText: {
    color: '#666',
    fontWeight: '500',
  },
  emptyState: {
    alignItems: 'center',
    justifyContent: 'center',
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
  },
});

export default MarketplaceScreen;
