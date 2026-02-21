import React, { useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  ScrollView,
  TextInput,
  Alert,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useRouter } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';
import { COLORS, FONTS, SPACING, RADIUS } from '../../src/constants/theme';
import { Button } from '../../src/components/Button';
import { Chip } from '../../src/components/Chip';
import { INTERESTS, PERSONALITY_TRAITS } from '../../src/constants/data';
import { useAuthStore } from '../../src/store/authStore';

const MIN_INTERESTS = 3;

export default function BioInterestsScreen() {
  const router = useRouter();
  const { user, updateUser } = useAuthStore();
  
  const [bio, setBio] = useState(user?.bio || '');
  const [selectedInterests, setSelectedInterests] = useState<string[]>(user?.interests || []);
  const [selectedTraits, setSelectedTraits] = useState<string[]>(user?.traits || []);

  const toggleInterest = (interest: string) => {
    if (selectedInterests.includes(interest)) {
      setSelectedInterests(selectedInterests.filter(i => i !== interest));
    } else {
      setSelectedInterests([...selectedInterests, interest]);
    }
  };

  const toggleTrait = (trait: string) => {
    if (selectedTraits.includes(trait)) {
      setSelectedTraits(selectedTraits.filter(t => t !== trait));
    } else {
      setSelectedTraits([...selectedTraits, trait]);
    }
  };

  const handleNext = async () => {
    if (selectedInterests.length < MIN_INTERESTS) {
      Alert.alert(
        'Select More Interests',
        `Please select at least ${MIN_INTERESTS} interests to continue.`
      );
      return;
    }

    await updateUser({
      bio: bio.trim() || undefined,
      interests: selectedInterests,
      traits: selectedTraits,
    });

    router.push('/onboarding/favourites');
  };

  const handleBack = () => {
    router.back();
  };

  return (
    <SafeAreaView style={styles.container}>
      <ScrollView
        contentContainerStyle={styles.scrollContent}
        showsVerticalScrollIndicator={false}
      >
        <View style={styles.header}>
          <TouchableOpacity style={styles.backButton} onPress={handleBack}>
            <Ionicons name="arrow-back" size={24} color={COLORS.text} />
          </TouchableOpacity>

          <View style={styles.stepIndicator}>
            <View style={[styles.stepDot, styles.stepDotCompleted]} />
            <View style={[styles.stepLine, styles.stepLineCompleted]} />
            <View style={[styles.stepDot, styles.stepDotCompleted]} />
            <View style={[styles.stepLine, styles.stepLineCompleted]} />
            <View style={[styles.stepDot, styles.stepDotActive]} />
            <View style={styles.stepLine} />
            <View style={styles.stepDot} />
          </View>
          <Text style={styles.stepLabel}>Step 3 of 4</Text>
          <Text style={styles.title}>Bio & Interests</Text>
          <Text style={styles.subtitle}>Share what makes you, you</Text>
        </View>

        <View style={styles.section}>
          <Text style={styles.sectionTitle}>About You (optional)</Text>
          <View style={styles.bioContainer}>
            <TextInput
              style={styles.bioInput}
              placeholder="Write something about yourself..."
              placeholderTextColor={COLORS.textMuted}
              value={bio}
              onChangeText={setBio}
              multiline
              maxLength={500}
            />
            <Text style={styles.charCount}>{bio.length}/500</Text>
          </View>
        </View>

        <View style={styles.section}>
          <View style={styles.sectionHeader}>
            <Text style={styles.sectionTitle}>Interests *</Text>
            <Text style={[
              styles.countBadge,
              selectedInterests.length >= MIN_INTERESTS && styles.countBadgeValid,
            ]}>
              {selectedInterests.length}/{MIN_INTERESTS}+ selected
            </Text>
          </View>
          <View style={styles.chipsContainer}>
            {INTERESTS.map((interest) => (
              <Chip
                key={interest}
                label={interest}
                selected={selectedInterests.includes(interest)}
                onPress={() => toggleInterest(interest)}
              />
            ))}
          </View>
        </View>

        <View style={styles.section}>
          <View style={styles.sectionHeader}>
            <Text style={styles.sectionTitle}>Personality Traits (optional)</Text>
            <Text style={styles.countBadge}>
              {selectedTraits.length} selected
            </Text>
          </View>
          <View style={styles.chipsContainer}>
            {PERSONALITY_TRAITS.map((trait) => (
              <Chip
                key={trait}
                label={trait}
                selected={selectedTraits.includes(trait)}
                onPress={() => toggleTrait(trait)}
                variant="filled"
              />
            ))}
          </View>
        </View>

        <View style={styles.footer}>
          <Button
            title="Next"
            onPress={handleNext}
            size="lg"
            disabled={selectedInterests.length < MIN_INTERESTS}
            style={styles.nextButton}
          />
        </View>
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: COLORS.background,
  },
  scrollContent: {
    flexGrow: 1,
    padding: SPACING.lg,
  },
  header: {
    alignItems: 'center',
    marginBottom: SPACING.xl,
  },
  backButton: {
    position: 'absolute',
    left: 0,
    top: 0,
    width: 44,
    height: 44,
    borderRadius: 22,
    backgroundColor: COLORS.surfaceAlt,
    justifyContent: 'center',
    alignItems: 'center',
  },
  stepIndicator: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: SPACING.md,
    marginTop: SPACING.xl,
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
  stepDotCompleted: {
    backgroundColor: COLORS.success,
  },
  stepLine: {
    width: 24,
    height: 2,
    backgroundColor: COLORS.border,
    marginHorizontal: 4,
  },
  stepLineCompleted: {
    backgroundColor: COLORS.success,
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
    textAlign: 'center',
  },
  section: {
    marginBottom: SPACING.xl,
  },
  sectionHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: SPACING.md,
  },
  sectionTitle: {
    fontSize: FONTS.sizes.md,
    fontWeight: '600',
    color: COLORS.text,
    marginBottom: SPACING.sm,
  },
  countBadge: {
    fontSize: FONTS.sizes.sm,
    color: COLORS.textSecondary,
    paddingHorizontal: SPACING.sm,
    paddingVertical: 2,
    borderRadius: RADIUS.full,
    backgroundColor: COLORS.surfaceAlt,
  },
  countBadgeValid: {
    backgroundColor: COLORS.primaryLight,
    color: COLORS.primaryDark,
  },
  bioContainer: {
    borderWidth: 1,
    borderColor: COLORS.border,
    borderRadius: RADIUS.md,
    backgroundColor: COLORS.background,
  },
  bioInput: {
    padding: SPACING.md,
    fontSize: FONTS.sizes.md,
    color: COLORS.text,
    minHeight: 100,
    textAlignVertical: 'top',
  },
  charCount: {
    fontSize: FONTS.sizes.xs,
    color: COLORS.textMuted,
    textAlign: 'right',
    padding: SPACING.sm,
    paddingTop: 0,
  },
  chipsContainer: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: SPACING.sm,
  },
  footer: {
    marginTop: 'auto',
    paddingTop: SPACING.lg,
  },
  nextButton: {
    width: '100%',
  },
});
