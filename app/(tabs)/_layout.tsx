import { Tabs } from 'expo-router';
import { Compass, PawPrint, Heart } from 'lucide-react-native';
import { useTheme } from '@/theme/ThemeProvider';
import { Platform } from 'react-native';

export default function TabLayout() {
  const theme = useTheme();

  const iconColor = (focused: boolean) => (focused ? theme.colors.primary : theme.colors.textMuted);

  return (
    <Tabs
      screenOptions={{
        headerShown: false,
        tabBarActiveTintColor: theme.colors.primary,
        tabBarInactiveTintColor: theme.colors.textMuted,
        tabBarStyle: {
          backgroundColor: theme.colors.surface,
          borderTopColor: theme.colors.border,
          height: Platform.OS === 'web' ? 56 : undefined,
        },
        tabBarLabelStyle: { fontSize: 11, fontWeight: '600' },
      }}
    >
      <Tabs.Screen
        name="index"
        options={{
          title: 'Explore',
          tabBarIcon: ({ focused }) => <PawPrint size={24} color={iconColor(focused)} strokeWidth={2} />,
        }}
      />
      <Tabs.Screen
        name="discover"
        options={{
          title: 'Discover',
          tabBarIcon: ({ focused }) => <Compass size={24} color={iconColor(focused)} strokeWidth={2} />,
        }}
      />
      <Tabs.Screen
        name="favorites"
        options={{
          title: 'Favorites',
          tabBarIcon: ({ focused }) => <Heart size={24} color={iconColor(focused)} strokeWidth={2} />,
        }}
      />
    </Tabs>
  );
}
