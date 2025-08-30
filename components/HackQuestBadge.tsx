import React from 'react';
import { View, StyleSheet, TouchableOpacity, Linking } from 'react-native';
import { ThemedText } from '@/components/ThemedText';
import { useThemeColor } from '@/hooks/useThemeColor';

export function HackQuestBadge() {
  const placeholderColor = useThemeColor({}, 'placeholder');
  const tintColor = useThemeColor({}, 'tint');

  const handlePress = () => {
    Linking.openURL('https://hackquest.io');
  };

  return (
    <TouchableOpacity onPress={handlePress} style={styles.container}>
      <View style={styles.badge}>
        <ThemedText style={[styles.poweredText, { color: placeholderColor }]}>
          Built with ❤️ by
        </ThemedText>
        <ThemedText style={[styles.brandText, { color: tintColor }]}>
          HackQuest
        </ThemedText>
        <ThemedText style={[styles.forText, { color: placeholderColor }]}>
          for XION
        </ThemedText>
      </View>
    </TouchableOpacity>
  );
}

const styles = StyleSheet.create({
  container: {
    alignItems: 'center',
    paddingVertical: 20,
    paddingHorizontal: 20,
  },
  badge: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
  },
  poweredText: {
    fontSize: 12,
    fontWeight: '400',
  },
  brandText: {
    fontSize: 12,
    fontWeight: '600',
  },
  forText: {
    fontSize: 12,
    fontWeight: '400',
  },
});