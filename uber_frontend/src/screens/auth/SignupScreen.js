import React, { useState } from 'react';
import { View, Text, TextInput, TouchableOpacity, StyleSheet, Alert, Switch, ActivityIndicator, ScrollView, KeyboardAvoidingView, Platform } from 'react-native';
import { signup, login } from '../../api/authApi';
import useAuthStore from '../../store/authStore';
import { COLORS, FONTS, SPACING, RADIUS } from '../../utils/constants';

const showAlert = (title, message) => {
  if (Platform.OS === 'web') {
    window.alert(`${title}\n${message}`);
  } else {
    Alert.alert(title, message);
  }
};

const SignupScreen = ({ navigation }) => {
  const [firstName, setFirstName] = useState('');
  const [lastName, setLastName] = useState('');
  const [email, setEmail] = useState('');
  const [phone, setPhone] = useState('');
  const [password, setPassword] = useState('');
  const [isDriver, setIsDriver] = useState(false);
  const [loading, setLoading] = useState(false);
  
  const setAuth = useAuthStore((state) => state.setAuth);

  const handleSignup = async () => {
    if (!firstName || !email || !password) return showAlert('Missing Fields', 'Please fill all required fields');
    setLoading(true);
    try {
      await signup({
        first_name: firstName,
        last_name: lastName,
        email,
        phone_number: phone,
        password,
        role: isDriver ? 'driver' : 'rider'
      });
      const data = await login(email, password);
      console.log('Login after signup response:', data);
      setAuth(data.user, data.access_token);
    } catch (error) {
      console.error('Signup error:', error);
      const message = error?.response?.data?.detail || error?.message || 'An error occurred';
      showAlert('Signup Failed', message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <KeyboardAvoidingView style={styles.scrollContainer} behavior={Platform.OS === 'ios' ? 'padding' : undefined}>
      <ScrollView contentContainerStyle={styles.scrollContent} keyboardShouldPersistTaps="handled">
        <View style={styles.container}>
          {/* Brand Header */}
          <View style={styles.brandHeader}>
            <View style={styles.logoCircle}>
              <Text style={styles.logoText}>🚕</Text>
            </View>
            <Text style={styles.brandName}>Join RapidGo</Text>
          </View>

          {/* Role Selector */}
          <View style={styles.roleSelector}>
            <TouchableOpacity 
              style={[styles.roleTab, !isDriver && styles.roleTabActive]}
              onPress={() => setIsDriver(false)}
              activeOpacity={0.8}
            >
              <Text style={styles.roleIcon}>🧑</Text>
              <Text style={[styles.roleText, !isDriver && styles.roleTextActive]}>Rider</Text>
            </TouchableOpacity>
            <TouchableOpacity 
              style={[styles.roleTab, isDriver && styles.roleTabActive]}
              onPress={() => setIsDriver(true)}
              activeOpacity={0.8}
            >
              <Text style={styles.roleIcon}>🏍️</Text>
              <Text style={[styles.roleText, isDriver && styles.roleTextActive]}>Driver</Text>
            </TouchableOpacity>
          </View>

          {/* Signup Form */}
          <View style={styles.formCard}>
            <View style={styles.nameRow}>
              <View style={[styles.inputGroup, { flex: 1, marginRight: SPACING.sm }]}>
                <Text style={styles.inputLabel}>First Name</Text>
                <TextInput style={styles.input} placeholder="John" placeholderTextColor={COLORS.textLight} value={firstName} onChangeText={setFirstName} />
              </View>
              <View style={[styles.inputGroup, { flex: 1, marginLeft: SPACING.sm }]}>
                <Text style={styles.inputLabel}>Last Name</Text>
                <TextInput style={styles.input} placeholder="Doe" placeholderTextColor={COLORS.textLight} value={lastName} onChangeText={setLastName} />
              </View>
            </View>

            <View style={styles.inputGroup}>
              <Text style={styles.inputLabel}>Email</Text>
              <TextInput style={styles.input} placeholder="john@example.com" placeholderTextColor={COLORS.textLight} keyboardType="email-address" autoCapitalize="none" value={email} onChangeText={setEmail} />
            </View>
            
            <View style={styles.inputGroup}>
              <Text style={styles.inputLabel}>Phone Number</Text>
              <TextInput style={styles.input} placeholder="+91 98765 43210" placeholderTextColor={COLORS.textLight} keyboardType="phone-pad" value={phone} onChangeText={setPhone} />
            </View>
            
            <View style={styles.inputGroup}>
              <Text style={styles.inputLabel}>Password</Text>
              <TextInput style={styles.input} placeholder="Min 8 characters" placeholderTextColor={COLORS.textLight} secureTextEntry value={password} onChangeText={setPassword} />
            </View>

            <TouchableOpacity 
              style={[styles.signupButton, loading && styles.buttonDisabled]} 
              onPress={handleSignup}
              disabled={loading}
              activeOpacity={0.85}
            >
              {loading ? (
                <ActivityIndicator color={COLORS.textOnBrand} />
              ) : (
                <Text style={styles.signupButtonText}>Create Account</Text>
              )}
            </TouchableOpacity>
          </View>

          {/* Footer */}
          <TouchableOpacity style={styles.loginLink} onPress={() => navigation.navigate('Login')}>
            <Text style={styles.loginText}>
              Already have an account? <Text style={styles.loginHighlight}>Log In</Text>
            </Text>
          </TouchableOpacity>
        </View>
      </ScrollView>
    </KeyboardAvoidingView>
  );
};

const styles = StyleSheet.create({
  scrollContainer: {
    flex: 1,
    backgroundColor: COLORS.background,
  },
  scrollContent: {
    flexGrow: 1,
    justifyContent: 'center',
  },
  container: {
    padding: SPACING.lg,
  },
  brandHeader: {
    alignItems: 'center',
    marginBottom: SPACING.lg,
  },
  logoCircle: {
    width: 64,
    height: 64,
    borderRadius: 32,
    backgroundColor: COLORS.brand,
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: SPACING.sm,
    shadowColor: COLORS.brand,
    shadowOffset: { width: 0, height: 6 },
    shadowOpacity: 0.35,
    shadowRadius: 12,
    elevation: 8,
  },
  logoText: {
    fontSize: 30,
  },
  brandName: {
    ...FONTS.h2,
    color: COLORS.primary,
  },
  roleSelector: {
    flexDirection: 'row',
    backgroundColor: COLORS.surface,
    borderRadius: RADIUS.lg,
    padding: SPACING.xs,
    marginBottom: SPACING.lg,
    shadowColor: COLORS.shadow,
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.06,
    shadowRadius: 8,
    elevation: 2,
  },
  roleTab: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: SPACING.md,
    borderRadius: RADIUS.md,
  },
  roleTabActive: {
    backgroundColor: COLORS.brand,
    shadowColor: COLORS.brand,
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.3,
    shadowRadius: 6,
    elevation: 3,
  },
  roleIcon: {
    fontSize: 20,
    marginRight: SPACING.sm,
  },
  roleText: {
    ...FONTS.bodyBold,
    color: COLORS.textSecondary,
  },
  roleTextActive: {
    color: COLORS.textOnBrand,
  },
  formCard: {
    backgroundColor: COLORS.surface,
    borderRadius: RADIUS.xl,
    padding: SPACING.lg,
    shadowColor: COLORS.shadow,
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.08,
    shadowRadius: 16,
    elevation: 4,
  },
  nameRow: {
    flexDirection: 'row',
  },
  inputGroup: {
    marginBottom: SPACING.md,
  },
  inputLabel: {
    ...FONTS.small,
    fontSize: 13,
    fontWeight: '600',
    color: COLORS.textSecondary,
    marginBottom: 6,
    textTransform: 'uppercase',
    letterSpacing: 0.5,
  },
  input: {
    backgroundColor: COLORS.surfaceAlt,
    paddingVertical: 14,
    paddingHorizontal: SPACING.md,
    borderRadius: RADIUS.md,
    fontSize: 16,
    color: COLORS.text,
    borderWidth: 1,
    borderColor: COLORS.border,
  },
  signupButton: {
    backgroundColor: COLORS.brand,
    paddingVertical: SPACING.md,
    borderRadius: RADIUS.md,
    alignItems: 'center',
    marginTop: SPACING.sm,
    shadowColor: COLORS.brand,
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.3,
    shadowRadius: 8,
    elevation: 4,
  },
  buttonDisabled: {
    opacity: 0.7,
  },
  signupButtonText: {
    ...FONTS.button,
    color: COLORS.textOnBrand,
    fontSize: 18,
  },
  loginLink: {
    marginTop: SPACING.lg,
    alignItems: 'center',
  },
  loginText: {
    ...FONTS.body,
    color: COLORS.textSecondary,
  },
  loginHighlight: {
    color: COLORS.brand,
    fontWeight: '700',
  },
});

export default SignupScreen;
