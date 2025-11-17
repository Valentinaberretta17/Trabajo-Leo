import { useState, useEffect, useRef } from 'react';
import { 
  View, 
  Text, 
  Image, 
  ScrollView, 
  StyleSheet, 
  ActivityIndicator,
  TouchableOpacity,
  Animated
} from 'react-native';
import { useLocalSearchParams, useRouter } from 'expo-router';
import { useFavorites } from '../../contextos/FavoritesContext';

// Función para traducir categorías
const traducirCategoria = (category) => {
  const traducciones = {
    "electronics": "Electrónica",
    "jewelery": "Joyería",
    "men's clothing": "Ropa de Hombre",
    "women's clothing": "Ropa de Mujer"
  };
  return traducciones[category?.toLowerCase()] || category;
};

export default function ProductoDetalle() {
  const { id } = useLocalSearchParams();
  const router = useRouter();
  const [producto, setProducto] = useState(null);
  const [loading, setLoading] = useState(true);
  const fadeAnim = useRef(new Animated.Value(0)).current;
  const scaleAnim = useRef(new Animated.Value(0.8)).current;
  const { favorites, toggleFavorite } = useFavorites();

  useEffect(() => {
    if (!id) return;
    
    // Resetear animaciones al cambiar de producto
    fadeAnim.setValue(0);
    scaleAnim.setValue(0.8);
    
    fetch(`https://fakestoreapi.com/products/${id}`)
      .then(response => response.json())
      .then(data => {
        setProducto(data);
        setLoading(false);
        // Animaciones de entrada
        Animated.parallel([
          Animated.timing(fadeAnim, {
            toValue: 1,
            duration: 400,
            useNativeDriver: true,
          }),
          Animated.spring(scaleAnim, {
            toValue: 1,
            friction: 8,
            tension: 40,
            useNativeDriver: true,
          }),
        ]).start();
      })
      .catch(error => {
        console.error('Error fetching product:', error);
        setLoading(false);
      });
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [id]);

  const handleToggleFavorite = () => {
    if (!id) return;
    toggleFavorite(parseInt(id));
    
    // Animación de pulso al hacer favorito
    Animated.sequence([
      Animated.timing(scaleAnim, {
        toValue: 1.1,
        duration: 150,
        useNativeDriver: true,
      }),
      Animated.timing(scaleAnim, {
        toValue: 1,
        duration: 150,
        useNativeDriver: true,
      }),
    ]).start();
  };

  const isFavorite = id ? favorites.includes(parseInt(id)) : false;

  if (loading) {
    return (
      <View style={styles.loadingContainer}>
        <ActivityIndicator size="large" color="#6200ee" />
        <Text style={styles.loadingText}>Cargando producto...</Text>
      </View>
    );
  }

  if (!producto) {
    return (
      <View style={styles.errorContainer}>
        <Text style={styles.errorText}>Producto no encontrado</Text>
        <TouchableOpacity
          onPress={() => router.back()}
          style={styles.backButton}
        >
          <Text style={styles.backButtonText}>Volver</Text>
        </TouchableOpacity>
      </View>
    );
  }

  return (
    <ScrollView style={styles.container} showsVerticalScrollIndicator={false}>
      <Animated.View
        style={{
          opacity: fadeAnim,
          transform: [{ scale: scaleAnim }],
        }}
      >
        {/* Imagen del producto */}
        <View style={styles.imageContainer}>
          <Image source={{ uri: producto.image }} style={styles.imagen} />
          <TouchableOpacity
            onPress={handleToggleFavorite}
            style={styles.favoriteButton}
            activeOpacity={0.7}
          >
            <Text style={styles.favoriteIcon}>
              {isFavorite ? '❤️' : '🤍'}
            </Text>
          </TouchableOpacity>
        </View>

        {/* Información del producto */}
        <View style={styles.content}>
          <Text style={styles.titulo}>{producto.title}</Text>
          
          <View style={styles.ratingContainer}>
            <Text style={styles.rating}>
              ⭐ {producto.rating?.rate || 'N/D'} ({producto.rating?.count || 0} {producto.rating?.count === 1 ? 'reseña' : 'reseñas'})
            </Text>
          </View>

          <View style={styles.priceContainer}>
            <Text style={styles.precio}>${producto.price.toFixed(2)}</Text>
            <View style={styles.categoryBadge}>
              <Text style={styles.categoryText}>{traducirCategoria(producto.category)}</Text>
            </View>
          </View>

          <View style={styles.divider} />

          <Text style={styles.descripcionLabel}>Descripción</Text>
          <Text style={styles.descripcion}>{producto.description}</Text>

          {/* Botón de compra */}
          <TouchableOpacity
            style={styles.buyButton}
            activeOpacity={0.8}
            onPress={() => {
              // Animación al presionar
              Animated.sequence([
                Animated.timing(scaleAnim, {
                  toValue: 0.95,
                  duration: 100,
                  useNativeDriver: true,
                }),
                Animated.timing(scaleAnim, {
                  toValue: 1,
                  duration: 100,
                  useNativeDriver: true,
                }),
              ]).start();
              // Aquí iría la lógica de compra
              alert('¡Producto agregado al carrito!');
            }}
          >
            <Text style={styles.buyButtonText}>Agregar al Carrito</Text>
          </TouchableOpacity>
        </View>
      </Animated.View>
    </ScrollView>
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
  errorContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: '#f5f5f5',
    padding: 20,
  },
  errorText: {
    fontSize: 18,
    color: '#666',
    marginBottom: 20,
  },
  backButton: {
    backgroundColor: '#6200ee',
    paddingHorizontal: 20,
    paddingVertical: 10,
    borderRadius: 8,
  },
  backButtonText: {
    color: '#fff',
    fontSize: 16,
    fontWeight: 'bold',
  },
  imageContainer: {
    position: 'relative',
    backgroundColor: '#fff',
    padding: 20,
    alignItems: 'center',
    marginBottom: 10,
  },
  imagen: {
    width: '80%',
    maxWidth: 400,
    aspectRatio: 1,
    resizeMode: 'contain',
    backgroundColor: '#f0f0f0',
    borderRadius: 12,
  },
  favoriteButton: {
    position: 'absolute',
    top: 30,
    right: 30,
    backgroundColor: 'rgba(255, 255, 255, 0.9)',
    borderRadius: 25,
    width: 50,
    height: 50,
    justifyContent: 'center',
    alignItems: 'center',
    shadowColor: '#000',
    shadowOffset: {
      width: 0,
      height: 2,
    },
    shadowOpacity: 0.25,
    shadowRadius: 3.84,
    elevation: 5,
  },
  favoriteIcon: {
    fontSize: 28,
  },
  content: {
    backgroundColor: '#fff',
    padding: 20,
    borderTopLeftRadius: 20,
    borderTopRightRadius: 20,
  },
  titulo: {
    fontSize: 24,
    fontWeight: 'bold',
    color: '#333',
    marginBottom: 10,
    lineHeight: 32,
  },
  ratingContainer: {
    marginBottom: 15,
  },
  rating: {
    fontSize: 16,
    color: '#666',
  },
  priceContainer: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 20,
  },
  precio: {
    fontSize: 28,
    fontWeight: 'bold',
    color: '#6200ee',
  },
  categoryBadge: {
    backgroundColor: '#e0e0e0',
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 15,
  },
  categoryText: {
    fontSize: 12,
    color: '#666',
    textTransform: 'capitalize',
  },
  divider: {
    height: 1,
    backgroundColor: '#e0e0e0',
    marginVertical: 20,
  },
  descripcionLabel: {
    fontSize: 18,
    fontWeight: 'bold',
    color: '#333',
    marginBottom: 10,
  },
  descripcion: {
    fontSize: 16,
    color: '#666',
    lineHeight: 24,
    marginBottom: 30,
  },
  buyButton: {
    backgroundColor: '#6200ee',
    padding: 16,
    borderRadius: 12,
    alignItems: 'center',
    marginTop: 10,
  },
  buyButtonText: {
    color: '#fff',
    fontSize: 18,
    fontWeight: 'bold',
  },
});

