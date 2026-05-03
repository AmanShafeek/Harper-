import React, { useEffect, useRef } from 'react';
import { Animated, Easing, StyleSheet, Text, View } from 'react-native';
import { useColors } from '@/hooks/useColors';

interface ScoreRingProps {
  score: number;
  size?: number;
  strokeWidth?: number;
  showLabel?: boolean;
}

export function ScoreRing({ score, size = 80, strokeWidth = 6, showLabel = true }: ScoreRingProps) {
  const colors = useColors();
  const animatedValue = useRef(new Animated.Value(0)).current;

  useEffect(() => {
    Animated.timing(animatedValue, {
      toValue: score,
      duration: 800,
      easing: Easing.out(Easing.cubic),
      useNativeDriver: false,
    }).start();
  }, [score]);

  const getScoreColor = (s: number) => {
    if (s >= 80) return colors.accentGreen;
    if (s >= 60) return colors.accentAmber;
    return colors.accentRed;
  };

  const scoreColor = getScoreColor(score);
  const radius = (size - strokeWidth) / 2;
  const circumference = 2 * Math.PI * radius;
  const center = size / 2;

  // We build the ring purely with Views using rotation trick
  const rotationDegrees = animatedValue.interpolate({
    inputRange: [0, 100],
    outputRange: ['0deg', '360deg'],
  });

  const progressRatio = score / 100;
  const segmentStyle = {
    width: size,
    height: size,
    borderRadius: size / 2,
    borderWidth: strokeWidth,
    borderColor: colors.muted,
    position: 'absolute' as const,
    top: 0,
    left: 0,
  };

  return (
    <View style={{ width: size, height: size, alignItems: 'center', justifyContent: 'center' }}>
      {/* Background ring */}
      <View style={[segmentStyle, { borderColor: colors.muted }]} />
      {/* Progress arc approximation using clip */}
      <View style={StyleSheet.absoluteFill}>
        <ProgressArc score={score} size={size} strokeWidth={strokeWidth} color={scoreColor} trackColor={colors.muted} />
      </View>
      {/* Center text */}
      <View style={{ alignItems: 'center', justifyContent: 'center' }}>
        <Text style={{ fontSize: size * 0.24, fontWeight: '700', color: colors.foreground, fontFamily: 'JetBrainsMono_400Regular' }}>
          {score}
        </Text>
        {showLabel && (
          <Text style={{ fontSize: size * 0.12, color: colors.mutedForeground, marginTop: -2 }}>
            Score
          </Text>
        )}
      </View>
    </View>
  );
}

function ProgressArc({ score, size, strokeWidth, color, trackColor }: {
  score: number;
  size: number;
  strokeWidth: number;
  color: string;
  trackColor: string;
}) {
  const center = size / 2;
  const radius = center - strokeWidth / 2;

  // Render arc using multiple rotated views
  const segments = 36;
  const filledSegments = Math.round((score / 100) * segments);

  return (
    <View style={{ width: size, height: size }}>
      {Array.from({ length: segments }, (_, i) => {
        const angle = (i / segments) * 360 - 90;
        const isActive = i < filledSegments;
        return (
          <View
            key={i}
            style={{
              position: 'absolute',
              width: strokeWidth,
              height: strokeWidth,
              borderRadius: strokeWidth / 2,
              backgroundColor: isActive ? color : 'transparent',
              top: center + radius * Math.sin((angle * Math.PI) / 180) - strokeWidth / 2,
              left: center + radius * Math.cos((angle * Math.PI) / 180) - strokeWidth / 2,
            }}
          />
        );
      })}
    </View>
  );
}

interface ScoreBarProps {
  grammar: number;
  clarity: number;
  style: number;
  readability: number;
}

export function ScoreBar({ grammar, clarity, style, readability }: ScoreBarProps) {
  const colors = useColors();

  const bars = [
    { label: 'Grammar', value: grammar, color: colors.accentGreen },
    { label: 'Clarity', value: clarity, color: colors.accentBlue },
    { label: 'Style', value: style, color: colors.accentPurple },
    { label: 'Reading', value: readability, color: colors.accentAmber },
  ];

  return (
    <View style={{ gap: 8 }}>
      {bars.map(bar => (
        <View key={bar.label} style={{ flexDirection: 'row', alignItems: 'center', gap: 10 }}>
          <Text style={{ width: 58, fontSize: 11, color: colors.mutedForeground }}>{bar.label}</Text>
          <View style={{ flex: 1, height: 4, backgroundColor: colors.muted, borderRadius: 2 }}>
            <View
              style={{
                width: `${bar.value}%`,
                height: 4,
                backgroundColor: bar.color,
                borderRadius: 2,
              }}
            />
          </View>
          <Text style={{ width: 28, fontSize: 11, color: colors.foreground, textAlign: 'right', fontFamily: 'JetBrainsMono_400Regular' }}>
            {bar.value}
          </Text>
        </View>
      ))}
    </View>
  );
}
