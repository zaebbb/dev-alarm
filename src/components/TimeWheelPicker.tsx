// Путь: src/components/TimeWheelPicker.tsx
import React, { useRef, useEffect } from 'react';
import {
  View,
  Text,
  FlatList,
  StyleSheet,
  NativeSyntheticEvent,
  NativeScrollEvent,
} from 'react-native';
import { useTheme } from '../theme/ThemeContext';

interface Props {
  hour: number;
  minute: number;
  onChange: (hour: number, minute: number) => void;
}

const ITEM_HEIGHT = 54;
const VISIBLE_ITEMS = 3; // Видно 3 строки: верхняя, центральная (выбранная), нижняя

const HOURS = Array.from({ length: 24 }, (_, i) => i);
const MINUTES = Array.from({ length: 60 }, (_, i) => i);

export const TimeWheelPicker: React.FC<Props> = ({ hour, minute, onChange }) => {
  const { colors } = useTheme();
  const hourListRef = useRef<FlatList<number>>(null);
  const minuteListRef = useRef<FlatList<number>>(null);

  useEffect(() => {
    setTimeout(() => {
      hourListRef.current?.scrollToOffset({
        offset: hour * ITEM_HEIGHT,
        animated: false,
      });
      minuteListRef.current?.scrollToOffset({
        offset: minute * ITEM_HEIGHT,
        animated: false,
      });
    }, 50);
  }, [hour, minute]);

  const handleHourScrollEnd = (e: NativeSyntheticEvent<NativeScrollEvent>) => {
    const index = Math.round(e.nativeEvent.contentOffset.y / ITEM_HEIGHT);
    const clamped = Math.max(0, Math.min(23, index));
    onChange(clamped, minute);
  };

  const handleMinuteScrollEnd = (e: NativeSyntheticEvent<NativeScrollEvent>) => {
    const index = Math.round(e.nativeEvent.contentOffset.y / ITEM_HEIGHT);
    const clamped = Math.max(0, Math.min(59, index));
    onChange(hour, clamped);
  };

  const renderItem = (val: number, isSelected: boolean) => (
    <View style={styles.itemContainer}>
      <Text
        style={[
          styles.itemText,
          {
            color: isSelected ? colors.primary : colors.textSecondary,
            fontSize: isSelected ? 36 : 24,
            fontWeight: isSelected ? '800' : '500',
            opacity: isSelected ? 1 : 0.45,
          },
        ]}
      >
        {val.toString().padStart(2, '0')}
      </Text>
    </View>
  );

  return (
    <View style={styles.wrapper}>
      {/* Подсветка центральной выбранной строки */}
      <View
        pointerEvents="none"
        style={[
          styles.selectionHighlight,
          {
            backgroundColor: colors.primary + '18',
            borderColor: colors.primary,
          },
        ]}
      />

      {/* Барабан часов */}
      <View style={styles.wheelColumn}>
        <FlatList
          ref={hourListRef}
          data={HOURS}
          keyExtractor={(item) => `h_${item}`}
          showsVerticalScrollIndicator={false}
          snapToInterval={ITEM_HEIGHT}
          decelerationRate="fast"
          nestedScrollEnabled
          contentContainerStyle={{ paddingVertical: ITEM_HEIGHT }}
          getItemLayout={(_, index) => ({
            length: ITEM_HEIGHT,
            offset: ITEM_HEIGHT * index,
            index,
          })}
          onMomentumScrollEnd={handleHourScrollEnd}
          renderItem={({ item }) => renderItem(item, item === hour)}
        />
      </View>

      <Text style={[styles.colon, { color: colors.primary }]}>:</Text>

      {/* Барабан минут */}
      <View style={styles.wheelColumn}>
        <FlatList
          ref={minuteListRef}
          data={MINUTES}
          keyExtractor={(item) => `m_${item}`}
          showsVerticalScrollIndicator={false}
          snapToInterval={ITEM_HEIGHT}
          decelerationRate="fast"
          nestedScrollEnabled
          contentContainerStyle={{ paddingVertical: ITEM_HEIGHT }}
          getItemLayout={(_, index) => ({
            length: ITEM_HEIGHT,
            offset: ITEM_HEIGHT * index,
            index,
          })}
          onMomentumScrollEnd={handleMinuteScrollEnd}
          renderItem={({ item }) => renderItem(item, item === minute)}
        />
      </View>
    </View>
  );
};

const styles = StyleSheet.create({
  wrapper: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    height: ITEM_HEIGHT * VISIBLE_ITEMS,
    marginVertical: 12,
    position: 'relative',
  },
  selectionHighlight: {
    position: 'absolute',
    left: 24,
    right: 24,
    height: ITEM_HEIGHT,
    borderRadius: 14,
    borderWidth: 1.5,
  },
  wheelColumn: {
    width: 90,
    height: ITEM_HEIGHT * VISIBLE_ITEMS,
  },
  itemContainer: {
    height: ITEM_HEIGHT,
    alignItems: 'center',
    justifyContent: 'center',
  },
  itemText: {
    fontVariant: ['tabular-nums'],
  },
  colon: {
    fontSize: 34,
    fontWeight: '800',
    marginHorizontal: 8,
    paddingBottom: 4,
  },
});
