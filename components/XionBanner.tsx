import React from 'react';
import { View, StyleSheet, Dimensions } from 'react-native';
import Svg, { Path, Text as SvgText, G, Rect, LinearGradient, Stop, Defs } from 'react-native-svg';
import { useThemeColor } from '@/hooks/useThemeColor';

const { width: screenWidth } = Dimensions.get('window');

interface XionBannerProps {
  width?: number;
  height?: number;
}

export function XionBanner({ width = screenWidth - 40, height = 80 }: XionBannerProps) {
  const tintColor = useThemeColor({}, 'tint');
  const backgroundColor = useThemeColor({}, 'background');
  const textColor = useThemeColor({}, 'text');

  return (
    <View style={[styles.container, { width, height }]}>
      <Svg width={width} height={height} viewBox={`0 0 ${width} ${height}`}>
        <Defs>
          <LinearGradient id="gradient" x1="0%" y1="0%" x2="100%" y2="0%">
            <Stop offset="0%" stopColor="#4F46E5" stopOpacity="0.9" />
            <Stop offset="50%" stopColor="#7C3AED" stopOpacity="0.8" />
            <Stop offset="100%" stopColor="#EC4899" stopOpacity="0.9" />
          </LinearGradient>
        </Defs>
        
        {/* Background */}
        <Rect
          x="0"
          y="0"
          width={width}
          height={height}
          rx="12"
          ry="12"
          fill="url(#gradient)"
        />
        
        {/* Decorative circles */}
        <G opacity="0.3">
          <Path
            d={`M ${width * 0.1} ${height * 0.2} C ${width * 0.2} ${height * 0.1}, ${width * 0.3} ${height * 0.3}, ${width * 0.2} ${height * 0.4} C ${width * 0.1} ${height * 0.5}, ${width * 0.05} ${height * 0.3}, ${width * 0.1} ${height * 0.2}`}
            fill="rgba(255,255,255,0.4)"
          />
          <Path
            d={`M ${width * 0.85} ${height * 0.6} C ${width * 0.95} ${height * 0.5}, ${width * 0.9} ${height * 0.8}, ${width * 0.8} ${height * 0.75} C ${width * 0.75} ${height * 0.7}, ${width * 0.8} ${height * 0.65}, ${width * 0.85} ${height * 0.6}`}
            fill="rgba(255,255,255,0.3)"
          />
        </G>
        
        {/* XION Text */}
        <SvgText
          x={width / 2}
          y={height * 0.4}
          textAnchor="middle"
          fontSize="24"
          fontWeight="bold"
          fill="white"
          fontFamily="System"
        >
          XION
        </SvgText>
        
        {/* Subtitle */}
        <SvgText
          x={width / 2}
          y={height * 0.7}
          textAnchor="middle"
          fontSize="12"
          fill="rgba(255,255,255,0.9)"
          fontFamily="System"
        >
          Learning Journey
        </SvgText>
      </Svg>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    alignSelf: 'center',
    marginBottom: 20,
    shadowColor: '#000',
    shadowOffset: {
      width: 0,
      height: 2,
    },
    shadowOpacity: 0.25,
    shadowRadius: 3.84,
    elevation: 5,
  },
});