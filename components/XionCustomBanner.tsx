import React, { useState } from 'react';
import { View, StyleSheet, Dimensions, Image } from 'react-native';
import { useThemeColor } from '@/hooks/useThemeColor';

const { width: screenWidth } = Dimensions.get('window');

interface XionCustomBannerProps {
  width?: number;
  height?: number;
}

export function XionCustomBanner({ width = screenWidth - 32, height }: XionCustomBannerProps) {
  const [imageAspectRatio, setImageAspectRatio] = useState<number | null>(null);
  const tintColor = useThemeColor({}, 'tint');

  // Calculate height based on image aspect ratio if not provided
  const calculatedHeight = height || (imageAspectRatio ? width / imageAspectRatio : 140);

  return (
    <View style={[styles.container, { width, height: calculatedHeight }]}>
      <Image 
        source={require('@/assets/images/xion_banner.png')} 
        style={styles.image} 
        resizeMode="contain"
        onLoad={(event) => {
          const { width: imgWidth, height: imgHeight } = event.nativeEvent.source;
          setImageAspectRatio(imgWidth / imgHeight);
        }}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    alignSelf: 'stretch',
    shadowColor: '#000',
    shadowOffset: {
      width: 0,
      height: 2,
    },
    shadowOpacity: 0.25,
    shadowRadius: 3.84,
    elevation: 5,
    borderRadius: 12,
    overflow: 'hidden',
  },
  image: {
    width: '100%',
    height: '100%',
  },
});