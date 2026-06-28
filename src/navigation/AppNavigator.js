// src/navigation/AppNavigator.js
import React, { useEffect, useState } from 'react';
import { NavigationContainer } from '@react-navigation/native';
import { createStackNavigator } from '@react-navigation/stack';
import { onAuthStateChanged } from 'firebase/auth';
import { auth } from '../config/firebase';

// Screens
import SplashScreen  from '../screens/SplashScreen';
import LoginScreen   from '../screens/LoginScreen';
import HomeScreen    from '../screens/HomeScreen';
import CameraScreen  from '../screens/CameraScreen';
import DetailScreen  from '../screens/DetailScreen';

const Stack = createStackNavigator();

export default function AppNavigator() {
  const [user, setUser]       = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    // Firebase listener — fires whenever login/logout happens
    const unsubscribe = onAuthStateChanged(auth, (firebaseUser) => {
      setUser(firebaseUser);
      setLoading(false);
    });
    return unsubscribe; // cleanup on unmount
  }, []);

  if (loading) return <SplashScreen />;

  return (
    <NavigationContainer>
      <Stack.Navigator screenOptions={{ headerShown: false }}>
        {user ? (
          // ── Logged in ──────────────────────────────────────────
          <>
            <Stack.Screen name="Home"   component={HomeScreen} />
            <Stack.Screen name="Camera" component={CameraScreen} />
            <Stack.Screen name="Detail" component={DetailScreen} />
          </>
        ) : (
          // ── Not logged in ──────────────────────────────────────
          <Stack.Screen name="Login" component={LoginScreen} />
        )}
      </Stack.Navigator>
    </NavigationContainer>
  );
}
 /*
// src/navigation/AppNavigator.js
import React, { useEffect, useState } from 'react';
import { View, Text, ActivityIndicator } from 'react-native';
import { NavigationContainer } from '@react-navigation/native';
import { createStackNavigator } from '@react-navigation/stack';
import { onAuthStateChanged } from 'firebase/auth';
import { auth } from '../config/firebase';

import SplashScreen from '../screens/SplashScreen';
import LoginScreen  from '../screens/LoginScreen';
import HomeScreen   from '../screens/HomeScreen';
import CameraScreen from '../screens/CameraScreen';
import DetailScreen from '../screens/DetailScreen';

const Stack = createStackNavigator();

export default function AppNavigator() {
  const [user, setUser]       = useState(null);
  const [loading, setLoading] = useState(true);
  const [status, setStatus]   = useState('Warte auf Firebase...');

  useEffect(() => {
    setStatus('onAuthStateChanged wird registriert...');
    try {
      const unsubscribe = onAuthStateChanged(auth, (firebaseUser) => {
        setStatus('Firebase geantwortet! User: ' + (firebaseUser ? firebaseUser.email : 'null'));
        setUser(firebaseUser);
        setLoading(false);
      });
      return unsubscribe;
    } catch (e) {
      setStatus('FEHLER: ' + e.message);
      setLoading(false);
    }
  }, []);

  // Debug screen — zeigt was gerade passiert
  if (loading) {
    return (
      <View style={{ flex: 1, alignItems: 'center', justifyContent: 'center', padding: 24 }}>
        <ActivityIndicator size="large" color="#1D9E75" />
        <Text style={{ marginTop: 16, fontSize: 14, color: '#333', textAlign: 'center' }}>
          {status}
        </Text>
      </View>
    );
  }

  return (
    <NavigationContainer>
      <Stack.Navigator screenOptions={{ headerShown: false }}>
        {user ? (
          <>
            <Stack.Screen name="Home"   component={HomeScreen} />
            <Stack.Screen name="Camera" component={CameraScreen} />
            <Stack.Screen name="Detail" component={DetailScreen} />
          </>
        ) : (
          <Stack.Screen name="Login" component={LoginScreen} />
        )}
      </Stack.Navigator>
    </NavigationContainer>
  );
}
*/