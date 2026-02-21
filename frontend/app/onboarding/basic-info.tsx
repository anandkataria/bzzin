import React, { useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  KeyboardAvoidingView,
  Platform,
  ScrollView,
  TouchableOpacity,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useRouter } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';
import DateTimePicker from '@react-native-community/datetimepicker';
import { COLORS, FONTS, SPACING, RADIUS } from '../../src/constants/theme';
import { Button } from '../../src/components/Button';
import { Input } from '../../src/components/Input';
import { GENDERS } from '../../src/constants/data';
import { useAuthStore } from '../../src/store/authStore';

export default function BasicInfoScreen() {
  const router = useRouter();
  const { user, updateUser } = useAuthStore();
  
  const [name, setName] = useState(user?.name || '');
  const [dateOfBirth, setDateOfBirth] = useState<Date | null>(null);
  const [showDatePicker, setShowDatePicker] = useState(false);
  const [profession, setProfession] = useState(user?.profession || '');
  const [location, setLocation] = useState(user?.location?.address || '');
  const [gender, setGender] = useState(user?.gender || '');
  const [errors, setErrors] = useState<Record<string, string>>({});

  const calculateAge = (dob: Date): number => {
    const today = new Date();
    let age = today.getFullYear() - dob.getFullYear();
    const monthDiff = today.getMonth() - dob.getMonth();
    if (monthDiff < 0 || (monthDiff === 0 && today.getDate() < dob.getDate())) {
      age--;
    }
    return age;
  };

  const validate = (): boolean => {
    const newErrors: Record<string, string> = {};

    if (!name.trim()) {
      newErrors.name = 'Name is required';
    }

    if (!dateOfBirth) {
      newErrors.dateOfBirth = 'Date of birth is required';
    } else {
      const age = calculateAge(dateOfBirth);
      if (age < 18) {
        newErrors.dateOfBirth = 'You must be at least 18 years old';
      }
    }

    if (!location.trim()) {
      newErrors.location = 'Location is required';
    }

    if (!gender) {
      newErrors.gender = 'Please select your gender';
    }

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleNext = async () => {
    if (!validate()) return;

    // Save to local state
    const age = dateOfBirth ? calculateAge(dateOfBirth) : undefined;
    await updateUser({
      name: name.trim(),
      age,
      profession: profession.trim() || undefined,
      location: { address: location.trim() },
      gender,
    });

    router.push('/onboarding/photos');
  };

  const formatDate = (date: Date | null): string => {
    if (!date) return '';
    return date.toLocaleDateString('en-US', {
      year: 'numeric',
      month: 'long',
      day: 'numeric',
    });
  };

  return (
    <SafeAreaView style={styles.container}>
      <KeyboardAvoidingView
        behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
        style={styles.keyboardView}
      >
        <ScrollView
          contentContainerStyle={styles.scrollContent}
          keyboardShouldPersistTaps="handled"
          showsVerticalScrollIndicator={false}
        >
          <View style={styles.header}>
            <View style={styles.stepIndicator}>
              <View style={[styles.stepDot, styles.stepDotActive]} />
              <View style={styles.stepLine} />
              <View style={styles.stepDot} />
              <View style={styles.stepLine} />
              <View style={styles.stepDot} />
              <View style={styles.stepLine} />
              <View style={styles.stepDot} />
            </View>
            <Text style={styles.stepLabel}>Step 1 of 4</Text>
            <Text style={styles.title}>Basic info</Text>
            <Text style={styles.subtitle}>Tell us about yourself</Text>
          </View>

          <View style={styles.form}>
            <Input
              label="Name *"
              placeholder="Your full name"
              value={name}
              onChangeText={setName}
              error={errors.name}
              autoCapitalize="words"
            />

            <View style={styles.inputGroup}>
              <Text style={styles.label}>Date of Birth *</Text>
              <TouchableOpacity
                style={[
                  styles.dateButton,
                  errors.dateOfBirth && styles.dateButtonError,
                ]}
                onPress={() => setShowDatePicker(true)}
              >
                <Ionicons name="calendar-outline" size={20} color={COLORS.textSecondary} />
                <Text style={[
                  styles.dateText,
                  !dateOfBirth && styles.datePlaceholder,
                ]}>
                  {dateOfBirth ? formatDate(dateOfBirth) : 'Select your birthday'}
                </Text>
              </TouchableOpacity>
              {errors.dateOfBirth ? (
                <Text style={styles.error}>{errors.dateOfBirth}</Text>
              ) : null}
            </View>

            {showDatePicker && (
              <DateTimePicker
                value={dateOfBirth || new Date(2000, 0, 1)}
                mode="date"
                display={Platform.OS === 'ios' ? 'spinner' : 'default'}
                maximumDate={new Date()}
                onChange={(event, date) => {
                  setShowDatePicker(Platform.OS === 'ios');
                  if (date) setDateOfBirth(date);
                }}
              />
            )}

            {Platform.OS === 'ios' && showDatePicker && (
              <Button
                title="Done"
                variant="secondary"
                size="sm"
                onPress={() => setShowDatePicker(false)}
                style={styles.datePickerDone}
              />
            )}

            <Input
              label="Profession (optional)"
              placeholder="What do you do?"
              value={profession}
              onChangeText={setProfession}
            />

            <Input
              label="Location *"
              placeholder="City, Country"
              value={location}
              onChangeText={setLocation}
              error={errors.location}
              leftIcon={<Ionicons name="location-outline" size={20} color={COLORS.textSecondary} />}
            />

            <View style={styles.inputGroup}>
              <Text style={styles.label}>Gender *</Text>
              <View style={styles.genderOptions}>
                {GENDERS.map((g) => (
                  <TouchableOpacity
                    key={g.value}
                    style={[
                      styles.genderOption,
                      gender === g.value && styles.genderOptionSelected,
                    ]}
                    onPress={() => setGender(g.value)}
                  >
                    <Text style={[
                      styles.genderText,
                      gender === g.value && styles.genderTextSelected,
                    ]}>
                      {g.label}
                    </Text>
                  </TouchableOpacity>
                ))}
              </View>
              {errors.gender ? (
                <Text style={styles.error}>{errors.gender}</Text>
              ) : null}
            </View>
          </View>

          <View style={styles.footer}>
            <Button
              title="Next"
              onPress={handleNext}
              size="lg"
              style={styles.nextButton}
            />
          </View>
        </ScrollView>
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: COLORS.background,
  },
  keyboardView: {
    flex: 1,
  },
  scrollContent: {
    flexGrow: 1,
    padding: SPACING.lg,
  },
  header: {
    alignItems: 'center',
    marginBottom: SPACING.xl,
  },
  stepIndicator: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: SPACING.md,
  },
  stepDot: {
    width: 10,
    height: 10,
    borderRadius: 5,
    backgroundColor: COLORS.border,
  },
  stepDotActive: {
    backgroundColor: COLORS.primary,
  },
  stepLine: {
    width: 24,
    height: 2,
    backgroundColor: COLORS.border,
    marginHorizontal: 4,
  },
  stepLabel: {
    fontSize: FONTS.sizes.sm,
    color: COLORS.textSecondary,
    marginBottom: SPACING.sm,
  },
  title: {
    fontSize: FONTS.sizes.xxl,
    fontWeight: 'bold',
    color: COLORS.text,
    marginBottom: SPACING.xs,
  },
  subtitle: {
    fontSize: FONTS.sizes.md,
    color: COLORS.textSecondary,
  },
  form: {
    gap: SPACING.md,
    flex: 1,
  },
  inputGroup: {
    marginBottom: SPACING.xs,
  },
  label: {
    fontSize: FONTS.sizes.sm,
    fontWeight: '500',
    color: COLORS.text,
    marginBottom: SPACING.xs,
  },
  dateButton: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: SPACING.sm,
    paddingVertical: SPACING.md,
    paddingHorizontal: SPACING.md,
    borderWidth: 1,
    borderColor: COLORS.border,
    borderRadius: RADIUS.md,
    backgroundColor: COLORS.background,
  },
  dateButtonError: {
    borderColor: COLORS.error,
  },
  dateText: {
    fontSize: FONTS.sizes.md,
    color: COLORS.text,
  },
  datePlaceholder: {
    color: COLORS.textMuted,
  },
  datePickerDone: {
    marginTop: SPACING.sm,
    alignSelf: 'center',
  },
  genderOptions: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: SPACING.sm,
  },
  genderOption: {
    paddingVertical: SPACING.sm,
    paddingHorizontal: SPACING.md,
    borderWidth: 1,
    borderColor: COLORS.border,
    borderRadius: RADIUS.full,
    backgroundColor: COLORS.background,
  },
  genderOptionSelected: {
    backgroundColor: COLORS.primary,
    borderColor: COLORS.primary,
  },
  genderText: {
    fontSize: FONTS.sizes.sm,
    color: COLORS.text,
    fontWeight: '500',
  },
  genderTextSelected: {
    color: COLORS.textOnPrimary,
  },
  error: {
    fontSize: FONTS.sizes.xs,
    color: COLORS.error,
    marginTop: SPACING.xs,
  },
  footer: {
    paddingTop: SPACING.xl,
  },
  nextButton: {
    width: '100%',
  },
});
