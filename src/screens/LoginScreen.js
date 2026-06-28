// src/screens/LoginScreen.js
import React, { useState } from 'react';
import {
  View, Text, TextInput, TouchableOpacity,
  StyleSheet, KeyboardAvoidingView, Platform, ActivityIndicator,
} from 'react-native';
import {
  signInWithEmailAndPassword,
  createUserWithEmailAndPassword,
} from 'firebase/auth';
import { auth } from '../config/firebase';

export default function LoginScreen() {
  const [email, setEmail]           = useState('');
  const [password, setPassword]     = useState('');
  const [isRegister, setIsRegister] = useState(false);
  const [loading, setLoading]       = useState(false);
  const [error, setError]           = useState('');

  const handleSubmit = async () => {
    setError('');
    if (!email || !password) {
      setError('Bitte E-Mail und Passwort eingeben.');
      return;
    }
    if (password.length < 6) {
      setError('Passwort muss mindestens 6 Zeichen haben.');
      return;
    }
    setLoading(true);
    try {
      if (isRegister) {
        await createUserWithEmailAndPassword(auth, email, password);
      } else {
        await signInWithEmailAndPassword(auth, email, password);
      }
      // Navigation happens automatically via onAuthStateChanged in AppNavigator
    } catch (e) {
      setError(firebaseErrorMessage(e.code));
    } finally {
      setLoading(false);
    }
  };

  return (
    <KeyboardAvoidingView
      style={styles.container}
      behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
    >
      <View style={styles.inner}>

        {/* Header */}
        <Text style={styles.logo}>🌿</Text>
        <Text style={styles.title}>NatureSnap</Text>
        <Text style={styles.subtitle}>
          {isRegister ? 'Konto erstellen' : 'Willkommen zurück'}
        </Text>

        {/* Inputs */}
        <TextInput
          style={styles.input}
          placeholder="E-Mail"
          placeholderTextColor="#999"
          value={email}
          onChangeText={setEmail}
          keyboardType="email-address"
          autoCapitalize="none"
          autoCorrect={false}
        />
        <TextInput
          style={styles.input}
          placeholder="Passwort"
          placeholderTextColor="#999"
          value={password}
          onChangeText={setPassword}
          secureTextEntry
        />

        {/* Error */}
        {error ? <Text style={styles.error}>{error}</Text> : null}

        {/* Submit Button */}
        <TouchableOpacity
          style={styles.button}
          onPress={handleSubmit}
          disabled={loading}
        >
          {loading
            ? <ActivityIndicator color="#fff" />
            : <Text style={styles.buttonText}>
                {isRegister ? 'Registrieren' : 'Anmelden'}
              </Text>
          }
        </TouchableOpacity>

        {/* Toggle Register / Login */}
        <TouchableOpacity onPress={() => { setIsRegister(!isRegister); setError(''); }}>
          <Text style={styles.toggle}>
            {isRegister
              ? 'Bereits ein Konto? Anmelden'
              : 'Noch kein Konto? Registrieren'}
          </Text>
        </TouchableOpacity>

      </View>
    </KeyboardAvoidingView>
  );
}

// Translate Firebase error codes
function firebaseErrorMessage(code) {
  switch (code) {
    case 'auth/invalid-email':        return 'Ungültige E-Mail-Adresse.';
    case 'auth/user-not-found':       return 'Kein Konto mit dieser E-Mail.';
    case 'auth/wrong-password':       return 'Falsches Passwort.';
    case 'auth/email-already-in-use': return 'E-Mail wird bereits verwendet.';
    case 'auth/weak-password':        return 'Passwort zu schwach (min. 6 Zeichen).';
    case 'auth/too-many-requests':    return 'Zu viele Versuche. Kurz warten.';
    case 'auth/invalid-credential':   return 'E-Mail oder Passwort falsch.';
    default:                          return 'Fehler: ' + code;
  }
}
const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#F0F7F0',
  },
  inner: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: 28,
  },
  logo: {
    fontSize: 56,
    marginBottom: 8,
  },
  title: {
    fontSize: 26,
    fontWeight: '700',
    color: '#1D9E75',
    marginBottom: 4,
  },
  subtitle: {
    fontSize: 14,
    color: '#666',
    marginBottom: 28,
  },
  input: {
    width: '100%',
    backgroundColor: '#fff',
    borderRadius: 10,
    borderWidth: 1,
    borderColor: '#D8EDD8',
    paddingHorizontal: 16,
    paddingVertical: 12,
    fontSize: 15,
    color: '#222',
    marginBottom: 12,
  },
  error: {
    color: '#C0392B',
    fontSize: 13,
    marginBottom: 10,
    textAlign: 'center',
  },
  button: {
    width: '100%',
    backgroundColor: '#1D9E75',
    borderRadius: 10,
    paddingVertical: 14,
    alignItems: 'center',
    marginTop: 4,
    marginBottom: 16,
  },
  buttonText: {
    color: '#fff',
    fontSize: 16,
    fontWeight: '600',
  },
  toggle: {
    color: '#1D9E75',
    fontSize: 14,
  },
  });