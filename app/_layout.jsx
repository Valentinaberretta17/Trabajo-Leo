import React from 'react';
import { Stack } from 'expo-router';
import { FavoritesProvider } from '../contextos/FavoritesContext';

export default function RootLayout() {
  return (
    <FavoritesProvider>
      <Stack
        screenOptions={{
          headerStyle: {
            backgroundColor: '#6200ee',
          },
          headerTintColor: '#fff',
          headerTitleStyle: {
            fontWeight: 'bold',
          },
        }}
      >
        <Stack.Screen 
          name="index" 
          options={{ 
            title: 'Productos',
            headerRight: () => null
          }} 
        />
        <Stack.Screen 
          name="producto/[id]" 
          options={{ 
            title: 'Detalle del Producto',
            presentation: 'card'
          }} 
        />
      </Stack>
    </FavoritesProvider>
  );
}

