import { useEffect, useRef } from 'react';
import { Animated, TouchableOpacity } from 'react-native';
import Producto from './Producto';

export default function ProductoItem({ item, index, isFavorite, onToggleFavorite, onPress }) {
  const itemAnim = useRef(new Animated.Value(0)).current;

  useEffect(() => {
    itemAnim.setValue(0);
    Animated.timing(itemAnim, {
      toValue: 1,
      duration: 300,
      delay: index * 50,
      useNativeDriver: true,
    }).start();
  }, [itemAnim, index]);

  return (
    <Animated.View
      style={{
        opacity: itemAnim,
        transform: [{
          translateY: itemAnim.interpolate({
            inputRange: [0, 1],
            outputRange: [20, 0]
          })
        }]
      }}
    >
      <TouchableOpacity
        onPress={onPress}
        activeOpacity={0.7}
      >
        <Producto
          key={item.id}
          titulo={item.title}
          descripcion={item.description}
          precio={item.price}
          imagen={item.image}
          isFavorite={isFavorite}
          onToggleFavorite={onToggleFavorite}
        />
      </TouchableOpacity>
    </Animated.View>
  );
}

