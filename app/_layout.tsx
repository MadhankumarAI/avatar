import React from 'react';
import { Stack } from 'expo-router';
import { GestureHandlerRootView } from 'react-native-gesture-handler';

export default function RootLayout() {
  return (
    <GestureHandlerRootView style={{ flex: 1 }}>
      <Stack
        screenOptions={{
          headerStyle: {
            backgroundColor: '#1a1a1a',
          },
          headerTintColor: '#fff',
          headerTitleStyle: {
            fontWeight: 'bold',
          },
          contentStyle: {
            backgroundColor: '#0a0a0a',
          },
        }}
      >
        <Stack.Screen
          name="index"
          options={{
            title: 'Avatar Studio',
            headerShown: true,
          }}
        />
        <Stack.Screen
          name="chat"
          options={{
            title: 'Chat with Avatar',
            presentation: 'modal',
          }}
        />
        <Stack.Screen
          name="viewer"
          options={{
            title: 'Full Screen Viewer',
            headerShown: false,
          }}
        />
        <Stack.Screen
          name="test"
          options={{
            title: 'Test Avatar',
          }}
        />
      </Stack>
    </GestureHandlerRootView>
  );
}