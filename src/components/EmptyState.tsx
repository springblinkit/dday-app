import React from 'react';
import { StyleSheet, Text, View } from 'react-native';
import { useApp } from '@/context/AppContext';

export function EmptyState() {
  const { t, palette } = useApp();
  return (
    <View style={styles.wrap}>
      <Text style={styles.emoji}>📅</Text>
      <Text style={[styles.text, { color: palette.textSecondary }]}>
        {t.home.empty}
      </Text>
    </View>
  );
}

const styles = StyleSheet.create({
  wrap: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: 40,
  },
  emoji: { fontSize: 64, marginBottom: 16 },
  text: { fontSize: 16, textAlign: 'center' },
});
