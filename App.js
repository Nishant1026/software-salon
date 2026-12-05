import React from 'react';
import {
  initialWindowMetrics,
  SafeAreaProvider,
} from 'react-native-safe-area-context';
import AppErrorBoundary from './src/components/AppErrorBoundary';
import { AuthProvider } from './src/context/AuthContext';
import { SalonDataProvider } from './src/context/SalonDataContext';
import AppNavigator from './src/navigation/AppNavigator';

export default function App() {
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
