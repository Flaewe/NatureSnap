// src/screens/CameraScreen.js
import React, { useEffect, useRef, useState } from 'react';
import {
  View, Text, TouchableOpacity, StyleSheet,
  ActivityIndicator, Alert,
} from 'react-native';
import { CameraView, useCameraPermissions } from 'expo-camera';
import * as Location from 'expo-location';
import { LightSensor } from 'expo-sensors';

export default function CameraScreen({ navigation }) {
  const [cameraPermission, requestCameraPermission] = useCameraPermissions();
  const [locationPermission, setLocationPermission] = useState(null);
  const cameraRef = useRef(null);

  // Sensor states
  const [lightLux, setLightLux]   = useState(null);
  const [gpsReady, setGpsReady]   = useState(false);
  const [capturing, setCapturing] = useState(false);

  // ── LightSensor setup ────────────────────────────────────────────
  useEffect(() => {
    LightSensor.setUpdateInterval(1000);
    const subscription = LightSensor.addListener(({ illuminance }) => {
      setLightLux(Math.round(illuminance));
    });
    return () => subscription.remove();
  }, []);

  // ── Location permission ───────────────────────────────────────────
  useEffect(() => {
    (async () => {
      const { status } = await Location.requestForegroundPermissionsAsync();
      setLocationPermission(status === 'granted');
      if (status === 'granted') setGpsReady(true);
    })();
  }, []);

  // ── Capture: Foto + GPS gleichzeitig ─────────────────────────────
  const handleCapture = async () => {
    if (!cameraRef.current) return;
    setCapturing(true);
    try {
      // Foto und GPS parallel abrufen
      const [photo, location] = await Promise.all([
        cameraRef.current.takePictureAsync({ quality: 0.7 }),
        gpsReady
          ? Location.getCurrentPositionAsync({ accuracy: Location.Accuracy.Balanced })
          : Promise.resolve(null),
      ]);

      // Weiter zum DetailScreen mit allen Daten
      navigation.navigate('Detail', {
        photoUri:  photo.uri,
        latitude:  location?.coords.latitude  ?? null,
        longitude: location?.coords.longitude ?? null,
        altitude:  location?.coords.altitude  ?? null,
        lightLux:  lightLux ?? null,
      });
    } catch (e) {
      Alert.alert('Fehler', 'Foto konnte nicht aufgenommen werden: ' + e.message);
    } finally {
      setCapturing(false);
    }
  };

  // ── Permission: noch nicht entschieden ───────────────────────────
  if (!cameraPermission) {
    return (
      <View style={styles.center}>
        <ActivityIndicator size="large" color="#1D9E75" />
      </View>
    );
  }

  // ── Permission: verweigert ────────────────────────────────────────
  if (!cameraPermission.granted) {
    return (
      <View style={styles.center}>
        <Text style={styles.permText}>Kamera-Zugriff benötigt</Text>
        <TouchableOpacity style={styles.permBtn} onPress={requestCameraPermission}>
          <Text style={styles.permBtnText}>Erlauben</Text>
        </TouchableOpacity>
      </View>
    );
  }

  // ── Kamera-UI ─────────────────────────────────────────────────────
  return (
    <View style={styles.container}>

      {/* Zurück-Button */}
      <TouchableOpacity style={styles.backBtn} onPress={() => navigation.goBack()}>
        <Text style={styles.backText}>← Zurück</Text>
      </TouchableOpacity>

      {/* Kamera-Preview */}
      <CameraView ref={cameraRef} style={styles.camera} facing="back" />

      {/* Sensor-Anzeige */}
      <View style={styles.sensorBar}>
        <View style={styles.sensorItem}>
          <Text style={styles.sensorLabel}>📍 GPS</Text>
          <Text style={[styles.sensorValue, { color: gpsReady ? '#1D9E75' : '#E74C3C' }]}>
            {gpsReady ? 'Aktiv' : locationPermission === false ? 'Verweigert' : 'Warte...'}
          </Text>
        </View>
        <View style={styles.sensorDivider} />
        <View style={styles.sensorItem}>
          <Text style={styles.sensorLabel}>☀ Licht</Text>
          <Text style={styles.sensorValue}>
            {lightLux !== null ? `${lightLux} lx` : 'Lädt...'}
          </Text>
        </View>
      </View>

      {/* Auslöser */}
      <View style={styles.shutterRow}>
        <TouchableOpacity
          style={[styles.shutter, capturing && styles.shutterDisabled]}
          onPress={handleCapture}
          disabled={capturing}
        >
          {capturing
            ? <ActivityIndicator color="#1D9E75" />
            : <View style={styles.shutterInner} />
          }
        </TouchableOpacity>
      </View>

    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#000',
  },
  center: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: '#F0F7F0',
    gap: 16,
  },
  permText: {
    fontSize: 16,
    color: '#444',
  },
  permBtn: {
    backgroundColor: '#1D9E75',
    paddingHorizontal: 24,
    paddingVertical: 12,
    borderRadius: 10,
  },
  permBtnText: {
    color: '#fff',
    fontWeight: '600',
  },
  backBtn: {
    position: 'absolute',
    top: 52,
    left: 16,
    zIndex: 10,
    backgroundColor: 'rgba(0,0,0,0.45)',
    paddingHorizontal: 14,
    paddingVertical: 7,
    borderRadius: 20,
  },
  backText: {
    color: '#fff',
    fontSize: 14,
  },
  camera: {
    flex: 1,
  },
  sensorBar: {
    flexDirection: 'row',
    backgroundColor: 'rgba(0,0,0,0.7)',
    paddingVertical: 12,
    paddingHorizontal: 24,
    justifyContent: 'center',
    gap: 24,
  },
  sensorItem: {
    alignItems: 'center',
    gap: 2,
  },
  sensorLabel: {
    color: '#aaa',
    fontSize: 11,
  },
  sensorValue: {
    color: '#fff',
    fontSize: 14,
    fontWeight: '600',
  },
  sensorDivider: {
    width: 1,
    backgroundColor: '#444',
    marginHorizontal: 8,
  },
  shutterRow: {
    backgroundColor: '#111',
    alignItems: 'center',
    paddingVertical: 24,
  },
  shutter: {
    width: 70,
    height: 70,
    borderRadius: 35,
    backgroundColor: '#fff',
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 3,
    borderColor: '#aaa',
  },
  shutterDisabled: {
    opacity: 0.5,
  },
  shutterInner: {
    width: 54,
    height: 54,
    borderRadius: 27,
    backgroundColor: '#fff',
    borderWidth: 2,
    borderColor: '#ccc',
  },
});
