import { useState, useEffect } from 'react';
import { 
  View, 
  FlatList, 
  ActivityIndicator, 
  TextInput, 
  StyleSheet,
  TouchableOpacity,
  Text
} from 'react-native';
import { useRouter } from 'expo-router';
import ProductoItem from '../componentes/ProductoItem';
import { useFavorites } from '../contextos/FavoritesContext';

export default function Index() {
  const [dataApi, setData] = useState([]);
  const [loading, setLoading] = useState(true);
  const [searchQuery, setSearchQuery] = useState('');
  const { favorites, toggleFavorite } = useFavorites();

  const router = useRouter();

  // Traer datos de la API
  useEffect(() => {
    fetch('https://fakestoreapi.com/products')
      .then(response => response.json())
      .then(data => {
        setData(data);
        setLoading(false);
      })
      .catch(error => {
        console.error('Error fetching data:', error);
        setLoading(false);
      });
  }, []);


  const filteredProducts = dataApi.filter(producto =>
    producto && producto.title && producto.description &&
    (producto.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
     producto.description.toLowerCase().includes(searchQuery.toLowerCase()))
  );

  // Renderizar cada producto
  const renderProduct = ({ item, index }) => {
    if (!item || !item.id) return null;
    
    const isFavorite = favorites.includes(item.id);
    
    return (
      <ProductoItem
        item={item}
        index={index}
        isFavorite={isFavorite}
        onToggleFavorite={() => toggleFavorite(item.id)}
        onPress={() => router.push(`/producto/${item.id}`)}
      />
    );
  };


  if (loading) {
    return (
      <View style={styles.loadingContainer}>
        <ActivityIndicator size="large" color="#6200ee" />
        <Text style={styles.loadingText}>Cargando productos...</Text>
      </View>
    );
  }

  return (
    <View style={styles.container}>

      <View style={styles.searchContainer}>
        <TextInput
          style={styles.searchInput}
          placeholder="Buscar productos..."
          value={searchQuery}
          onChangeText={setSearchQuery}
          placeholderTextColor="#999"
        />
        {searchQuery.length > 0 && (
          <TouchableOpacity
            onPress={() => setSearchQuery('')}
            style={styles.clearButton}
          >
            <Text style={styles.clearButtonText}>✕</Text>
          </TouchableOpacity>
        )}
      </View>

      {/* Contador de favoritos */}
      {favorites.length > 0 && (
        <View style={styles.favoritesBadge}>
          <Text style={styles.favoritesText}>
            {favorites.length} favorito{favorites.length !== 1 ? 's' : ''}
          </Text>
        </View>
      )}

      {/* Lista de productos con FlatList */}
      <FlatList
        data={filteredProducts}
        renderItem={renderProduct}
        keyExtractor={(item) => item.id.toString()}
        contentContainerStyle={styles.listContainer}
        showsVerticalScrollIndicator={false}
        ListEmptyComponent={
          <View style={styles.emptyContainer}>
            <Text style={styles.emptyText}>No se encontraron productos</Text>
          </View>
        }
      />
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#f5f5f5',
  },
  loadingContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: '#f5f5f5',
  },
  loadingText: {
    marginTop: 10,
    fontSize: 16,
    color: '#666',
  },
  searchContainer: {
    flexDirection: 'row',
    padding: 10,
    backgroundColor: '#fff',
    alignItems: 'center',
    borderBottomWidth: 1,
    borderBottomColor: '#e0e0e0',
  },
  searchInput: {
    flex: 1,
    height: 40,
    backgroundColor: '#f0f0f0',
    borderRadius: 20,
    paddingHorizontal: 15,
    fontSize: 16,
    color: '#333',
  },
  clearButton: {
    marginLeft: 10,
    padding: 5,
  },
  clearButtonText: {
    fontSize: 18,
    color: '#999',
  },
  favoritesBadge: {
    backgroundColor: '#ff6b6b',
    padding: 8,
    marginHorizontal: 10,
    marginTop: 5,
    borderRadius: 15,
    alignSelf: 'flex-start',
  },
  favoritesText: {
    color: '#fff',
    fontSize: 12,
    fontWeight: 'bold',
  },
  listContainer: {
    padding: 10,
  },
  emptyContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    paddingTop: 100,
  },
  emptyText: {
    fontSize: 16,
    color: '#999',
  },
});

