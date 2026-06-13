import { useEffect } from 'react';
import { Stack, router } from 'expo-router';
import { GestureHandlerRootView } from 'react-native-gesture-handler';
import { StyleSheet } from 'react-native';
import { FontScaleProvider } from '../src/context/FontScaleContext';
import { initializeStorage } from '../src/storage/mmkvStorage';
import { storage } from '../src/storage/mmkvStorage';

initializeStorage();

export default function RootLayout() {
  useEffect(() => {
    const done = storage.getString('medlog_onboarding_done');
    if (!done) {
      router.replace('/onboarding');
    }
  }, []);

  return (
    <GestureHandlerRootView style={styles.root}>
      <FontScaleProvider>
        <Stack>
          <Stack.Screen name="onboarding" options={{ headerShown: false }} />
          <Stack.Screen name="(tabs)"     options={{ headerShown: false }} />
          <Stack.Screen
            name="add-medicine"
            options={{ presentation: 'modal', title: 'Add Medicine' }}
          />
          <Stack.Screen
            name="edit-medicine/[id]"
            options={{ presentation: 'modal', title: 'Edit Medicine' }}
          />
          <Stack.Screen
            name="pdf-preview"
            options={{ presentation: 'modal', title: 'PDF Preview' }}
          />
        </Stack>
      </FontScaleProvider>
    </GestureHandlerRootView>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1 },
});
