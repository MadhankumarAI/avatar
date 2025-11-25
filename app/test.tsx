import React, { useState, useEffect } from 'react';
import { View, StyleSheet, ScrollView } from 'react-native';
import TestAvatarComponent from '../components/TestAvatarComponent';
import { loadProfile } from '../utils/avatarManager';
import type { AvatarProfile } from '../types/profile';

export default function TestScreen() {
  const [profile, setProfile] = useState<AvatarProfile | null>(null);

  useEffect(() => {
    loadProfile()
      .then(setProfile)
      .catch(console.error);
  }, []);

  return (
    <ScrollView style={styles.container} contentContainerStyle={styles.content}>
      {profile && <TestAvatarComponent profile={profile} />}
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#0a0a0a',
  },
  content: {
    paddingBottom: 40,
  },
});