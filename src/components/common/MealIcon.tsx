import React from 'react';
import { Ionicons } from '@expo/vector-icons';
import { MealGroup } from '../../store/medicineStore';

interface Props {
  meal:  MealGroup;
  size?: number;
  color?: string;
}

const ICONS: Record<MealGroup, keyof typeof Ionicons.glyphMap> = {
  breakfast: 'sunny-outline',
  lunch:     'partly-sunny-outline',
  dinner:    'moon-outline',
};

export default function MealIcon({ meal, size = 16, color = '#6B6B6B' }: Props) {
  return <Ionicons name={ICONS[meal]} size={size} color={color} />;
}
