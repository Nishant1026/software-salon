import React, { useEffect } from 'react';
import { Platform } from 'react-native';
import {
  initialWindowMetrics,
  SafeAreaProvider,
} from 'react-native-safe-area-context';
import AppErrorBoundary from './src/components/AppErrorBoundary';
import { AuthProvider } from './src/context/AuthContext';
import { SalonDataProvider } from './src/context/SalonDataContext';
import AppNavigator from './src/navigation/AppNavigator';

export default function App() {
  useEffect(() => {
    if (Platform.OS !== 'web' || typeof document === 'undefined') return;
    if (document.getElementById('salon-hide-scrollbars')) return;
    const style = document.createElement('style');
    style.id = 'salon-hide-scrollbars';
    style.textContent =
      '* { scrollbar-width: none !important; -ms-overflow-style: none !important; } *::-webkit-scrollbar { display: none !important; width: 0 !important; height: 0 !important; }';
    document.head.appendChild(style);
  }, []);

  return (
    <SafeAreaProvider initialMetrics={initialWindowMetrics}>
      <AppErrorBoundary>
        <AuthProvider>
          <SalonDataProvider>
            <AppNavigator />
          </SalonDataProvider>
        </AuthProvider>
      </AppErrorBoundary>
    </SafeAreaProvider>
  );
}
