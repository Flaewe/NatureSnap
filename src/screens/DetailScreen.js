// src/screens/DetailScreen.js
import React, { useState } from 'react';
import {
  View, Text, TextInput, TouchableOpacity,
  StyleSheet, Image, ScrollView, ActivityIndicator, Alert,
} from 'react-native';
import MapView, { Marker } from 'react-native-maps';
import { collection, addDoc, doc, updateDoc, serverTimestamp } from 'firebase/firestore';
import { auth, db } from '../config/firebase';
import { uploadToCloudinary } from '../config/cloudinary';

export default function DetailScreen({ route, navigation }) {
  const params = route.params || {};
  const isEditing = !!params.find;
  const existing  = params.find || {};

  const [name, setName]     = useState(existing.name  || '');
  const [notes, setNotes]   = useState(existing.notes || '');
  const [saving, setSaving] = useState(false);

  const photoUri  = params.photoUri  || null;
  const photoUrl  = existing.photoUrl || null;
  const latitude  = params.latitude  ?? existing.latitude  ?? null;
  const longitude = params.longitude ?? existing.longitude ?? null;
  const altitude  = params.altitude  ?? existing.altitude  ?? null;
  const lightLux  = params.lightLux  ?? existing.lightLux  ?? null;

  const hasCoords = latitude !== null && longitude !== null;

  // ── Speichern ────────────────────────────────────────────────────
  const handleSave = async () => {
    if (!name.trim()) {
      Alert.alert('Hinweis', 'Bitte einen Namen eingeben.');
      return;
    }
    setSaving(true);
    try {
      let finalPhotoUrl = photoUrl;
      if (photoUri) {
        finalPhotoUrl = await uploadToCloudinary(photoUri);
      }

      if (isEditing) {
        await updateDoc(doc(db, 'finds', existing.id), {
          name:      name.trim(),
          notes:     notes.trim(),
          updatedAt: serverTimestamp(),
        });
      } else {
        await addDoc(collection(db, 'finds'), {
          userId:    auth.currentUser.uid,
          name:      name.trim(),
          notes:     notes.trim(),
          photoUrl:  finalPhotoUrl,
          latitude,
          longitude,
          altitude,
          lightLux,
          createdAt: serverTimestamp(),
          updatedAt: serverTimestamp(),
        });
      }
      navigation.navigate('Home');
    } catch (e) {
      Alert.alert('Fehler', 'Speichern fehlgeschlagen: ' + e.message);
    } finally {
      setSaving(false);
    }
  };

  return (
    <ScrollView style={styles.container} contentContainerStyle={styles.content}>

      {/* Zurück */}
      <TouchableOpacity style={styles.backBtn} onPress={() => navigation.goBack()}>
        <Text style={styles.backText}>← Zurück</Text>
      </TouchableOpacity>

      <Text style={styles.title}>
        {isEditing ? 'Fund bearbeiten' : 'Fund speichern'}
      </Text>

      {/* Foto */}
      {(photoUri || photoUrl) ? (
        <Image
          source={{ uri: photoUri || photoUrl }}
          style={styles.photo}
          resizeMode="cover"
        />
      ) : (
        <View style={styles.photoPlaceholder}>
          <Text style={styles.photoPlaceholderText}>🌿 Kein Foto</Text>
        </View>
      )}

      {/* Sensor-Daten */}
      <View style={styles.sensorRow}>
        <View style={styles.sensorItem}>
          <Text style={styles.sensorLabel}>📍 GPS</Text>
          <Text style={styles.sensorValue}>
            {hasCoords ? `${latitude.toFixed(4)}°N` : 'N/A'}
          </Text>
        </View>
        <View style={styles.sensorItem}>
          <Text style={styles.sensorLabel}>☀ Licht</Text>
          <Text style={styles.sensorValue}>
            {lightLux ? `${lightLux} lx` : 'N/A'}
          </Text>
        </View>
        <View style={styles.sensorItem}>
          <Text style={styles.sensorLabel}>⛰ Höhe</Text>
          <Text style={styles.sensorValue}>
            {altitude ? `${Math.round(altitude)} m` : 'N/A'}
          </Text>
        </View>
      </View>

      {/* Karte — nur wenn GPS vorhanden */}
      {hasCoords ? (
        <View style={styles.mapContainer}>
          <Text style={styles.label}>📍 Fundort</Text>
          <MapView
            style={styles.map}
            initialRegion={{
              latitude:        latitude,
              longitude:       longitude,
              latitudeDelta:   0.005,  // Zoom-Level — kleiner = mehr zoom
              longitudeDelta:  0.005,
            }}
            scrollEnabled={false}   // kein scrollen in der ScrollView
            zoomEnabled={true}
          >
            <Marker
              coordinate={{ latitude, longitude }}
              title={name || 'Fund'}
              description={`${latitude.toFixed(5)}°N, ${longitude.toFixed(5)}°E`}
            />
          </MapView>
        </View>
      ) : (
        <View style={styles.noMapBox}>
          <Text style={styles.noMapText}>📍 Kein GPS-Standort verfügbar</Text>
        </View>
      )}

      {/* Name Input */}
      <Text style={styles.label}>Name / Bezeichnung *</Text>
      <TextInput
        style={styles.input}
        placeholder="z.B. Fliegenpilz"
        placeholderTextColor="#999"
        value={name}
        onChangeText={setName}
      />

      {/* Notizen Input */}
      <Text style={styles.label}>Notizen</Text>
      <TextInput
        style={[styles.input, styles.textArea]}
        placeholder="Fundort, Besonderheiten..."
        placeholderTextColor="#999"
        value={notes}
        onChangeText={setNotes}
        multiline
        numberOfLines={4}
      />

      {/* Speichern Button */}
      <TouchableOpacity
        style={[styles.saveBtn, saving && styles.saveBtnDisabled]}
        onPress={handleSave}
        disabled={saving}
      >
        {saving
          ? <ActivityIndicator color="#fff" />
          : <Text style={styles.saveBtnText}>
              {isEditing ? 'Änderungen speichern' : '💾 Fund speichern'}
            </Text>
        }
      </TouchableOpacity>

    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#F0F7F0',
  },
  content: {
    padding: 20,
    paddingTop: 56,
  },
  backBtn: {
    marginBottom: 16,
  },
  backText: {
    color: '#1D9E75',
    fontSize: 15,
  },
  title: {
    fontSize: 22,
    fontWeight: '700',
    color: '#1D9E75',
    marginBottom: 16,
  },
  photo: {
    width: '100%',
    height: 220,
    borderRadius: 12,
    marginBottom: 16,
  },
  photoPlaceholder: {
    width: '100%',
    height: 120,
    borderRadius: 12,
    backgroundColor: '#E8F5E9',
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 16,
  },
  photoPlaceholderText: {
    fontSize: 32,
  },
  sensorRow: {
    flexDirection: 'row',
    backgroundColor: '#fff',
    borderRadius: 10,
    padding: 14,
    marginBottom: 16,
    borderWidth: 1,
    borderColor: '#D8EDD8',
    justifyContent: 'space-around',
  },
  sensorItem: {
    alignItems: 'center',
    gap: 4,
  },
  sensorLabel: {
    fontSize: 11,
    color: '#888',
  },
  sensorValue: {
    fontSize: 13,
    fontWeight: '600',
    color: '#222',
  },
  mapContainer: {
    marginBottom: 16,
  },
  map: {
    width: '100%',
    height: 200,
    borderRadius: 12,
    overflow: 'hidden',
    borderWidth: 1,
    borderColor: '#D8EDD8',
  },
  noMapBox: {
    backgroundColor: '#E8F5E9',
    borderRadius: 10,
    padding: 14,
    alignItems: 'center',
    marginBottom: 16,
  },
  noMapText: {
    fontSize: 13,
    color: '#888',
  },
  label: {
    fontSize: 13,
    fontWeight: '500',
    color: '#555',
    marginBottom: 6,
  },
  input: {
    backgroundColor: '#fff',
    borderRadius: 10,
    borderWidth: 1,
    borderColor: '#D8EDD8',
    paddingHorizontal: 14,
    paddingVertical: 11,
    fontSize: 15,
    color: '#222',
    marginBottom: 16,
  },
  textArea: {
    height: 100,
    textAlignVertical: 'top',
  },
  saveBtn: {
    backgroundColor: '#1D9E75',
    borderRadius: 10,
    paddingVertical: 14,
    alignItems: 'center',
    marginTop: 4,
    marginBottom: 32,
  },
  saveBtnDisabled: {
    opacity: 0.6,
  },
  saveBtnText: {
    color: '#fff',
    fontSize: 16,
    fontWeight: '600',
  },
});