import { useNavigation, useRoute } from "@react-navigation/native";
import { useEffect, useRef, useState } from "react";
import {
    ActivityIndicator,
    Animated,
    Image,
    ScrollView,
    StyleSheet,
    Text,
    TouchableOpacity,
    View,
} from "react-native";
import { useFavorites } from "../contextos/FavoritesContext";

// Traducir categoría
const traducirCategoria = (category) => {
  const traducciones = {
    electronics: "Electrónica",
    jewelery: "Joyería",
    "men's clothing": "Ropa de Hombre",
    "women's clothing": "Ropa de Mujer",
  };
  return traducciones[category?.toLowerCase()] || category;
};

export default function ProductDetail() {
  const navigation = useNavigation();
  const route = useRoute();
  const { id } = route.params; // ← ESTO CAMBIA PARA EXPO GO

  const [producto, setProducto] = useState(null);
  const [loading, setLoading] = useState(true);
  const fadeAnim = useRef(new Animated.Value(0)).current;
  const scaleAnim = useRef(new Animated.Value(0.8)).current;
  const { favorites, toggleFavorite } = useFavorites();

  useEffect(() => {
    if (!id) return;

    fadeAnim.setValue(0);
    scaleAnim.setValue(0.8);

    fetch(`https://fakestoreapi.com/products/${id}`)
      .then((response) => response.json())
      .then((data) => {
        setProducto(data);
        setLoading(false);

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
      .catch((error) => {
        console.error("Error fetching product:", error);
        setLoading(false);
      });
  }, [id]);

  const handleToggleFavorite = () => {
    toggleFavorite(id);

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

  const isFavorite = favorites.includes(id);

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
          onPress={() => navigation.goBack()}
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
        {/* Imagen */}
        <View style={styles.imageContainer}>
          <Image source={{ uri: producto.image }} style={styles.imagen} />

          <TouchableOpacity
            onPress={handleToggleFavorite}
            style={styles.favoriteButton}
            activeOpacity={0.7}
          >
            <Text style={styles.favoriteIcon}>
              {isFavorite ? "❤️" : "🤍"}
            </Text>
          </TouchableOpacity>
        </View>

        {/* Contenido */}
        <View style={styles.content}>
          <Text style={styles.titulo}>{producto.title}</Text>

          <View style={styles.ratingContainer}>
            <Text style={styles.rating}>
              ⭐ {producto.rating?.rate} ({producto.rating?.count} reseñas)
            </Text>
          </View>

          <View style={styles.priceContainer}>
            <Text style={styles.precio}>${producto.price.toFixed(2)}</Text>

            <View style={styles.categoryBadge}>
              <Text style={styles.categoryText}>
                {traducirCategoria(producto.category)}
              </Text>
            </View>
          </View>

          <View style={styles.divider} />

          <Text style={styles.descripcionLabel}>Descripción</Text>
          <Text style={styles.descripcion}>{producto.description}</Text>

          {/* Botón */}
          <TouchableOpacity
            style={styles.buyButton}
            activeOpacity={0.8}
            onPress={() => alert("¡Producto agregado al carrito!")}
          >
            <Text style={styles.buyButtonText}>Agregar al Carrito</Text>
          </TouchableOpacity>
        </View>
      </Animated.View>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: "#f5f5f5" },
  loadingContainer: {
    flex: 1,
    justifyContent: "center",
    alignItems: "center",
    backgroundColor: "#f5f5f5",
  },
  loadingText: { marginTop: 10, color: "#666" },
  errorContainer: { flex: 1, justifyContent: "center", alignItems: "center" },
  errorText: { marginBottom: 20, color: "#666" },
  backButton: {
    backgroundColor: "#6200ee",
    paddingHorizontal: 20,
    paddingVertical: 10,
    borderRadius: 8,
  },
  backButtonText: { color: "#fff", fontWeight: "bold" },
  imageContainer: {
    backgroundColor: "#fff",
    padding: 20,
    alignItems: "center",
  },
  imagen: {
    width: "80%",
    aspectRatio: 1,
    resizeMode: "contain",
    borderRadius: 12,
    backgroundColor: "#eee",
  },
  favoriteButton: {
    position: "absolute",
    top: 30,
    right: 30,
    backgroundColor: "#fff",
    width: 50,
    height: 50,
    borderRadius: 25,
    justifyContent: "center",
    alignItems: "center",
  },
  favoriteIcon: { fontSize: 28 },
  content: { backgroundColor: "#fff", padding: 20 },
  titulo: { fontSize: 24, fontWeight: "bold", marginBottom: 10 },
  rating: { color: "#666" },
  priceContainer: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    marginBottom: 20,
  },
  precio: { fontSize: 28, fontWeight: "bold", color: "#6200ee" },
  categoryBadge: {
    backgroundColor: "#ddd",
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 12,
  },
  categoryText: { fontSize: 12, color: "#444" },
  divider: { height: 1, backgroundColor: "#ddd", marginVertical: 20 },
  descripcionLabel: { fontSize: 18, fontWeight: "bold" },
  descripcion: { color: "#666", marginBottom: 20 },
  buyButton: {
    backgroundColor: "#6200ee",
    padding: 16,
    borderRadius: 12,
    alignItems: "center",
  },
  buyButtonText: { color: "#fff", fontWeight: "bold", fontSize: 18 },
});