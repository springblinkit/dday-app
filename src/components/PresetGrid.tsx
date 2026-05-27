import React from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import { PRESETS, PresetDefinition } from '@/presets/presets';
import { useApp } from '@/context/AppContext';

interface Props {
  selected?: string;
  onSelect: (preset: PresetDefinition) => void;
}

export function PresetGrid({ selected, onSelect }: Props) {
  const { t, palette } = useApp();

  return (
    <View style={styles.grid}>
      {PRESETS.map((p) => {
        const isSel = selected === p.id;
        return (
          <Pressable
            key={p.id}
            onPress={() => onSelect(p)}
            style={({ pressed }) => [
              styles.item,
              {
                backgroundColor: isSel ? palette.primary : palette.surface,
                borderColor: palette.border,
                opacity: pressed ? 0.85 : 1,
              },
            ]}
          >
            <Text style={styles.icon}>{p.icon}</Text>
            <Text
              style={[
                styles.label,
                { color: isSel ? palette.primaryText : palette.text },
              ]}
            >
              {(t.preset as any)[p.i18nKey]}
            </Text>
          </Pressable>
        );
      })}
    </View>
  );
}

const styles = StyleSheet.create({
  grid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    marginHorizontal: -4,
  },
  item: {
    width: '20%',
    aspectRatio: 1,
    paddingHorizontal: 4,
    paddingVertical: 6,
    borderRadius: 14,
    borderWidth: 1,
    alignItems: 'center',
    justifyContent: 'center',
    marginVertical: 4,
  },
  icon: { fontSize: 24, marginBottom: 4 },
  label: { fontSize: 11, fontWeight: '600', textAlign: 'center' },
});
