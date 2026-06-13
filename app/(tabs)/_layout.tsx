import { Tabs, router } from 'expo-router';
import { TouchableOpacity } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { C } from '../../src/constants/colors';

function AddButton() {
  return (
    <TouchableOpacity
      onPress={() => router.push('/add-medicine')}
      style={{ marginRight: 16 }}
      hitSlop={8}
    >
      <Ionicons name="add" size={28} color={C.teal} />
    </TouchableOpacity>
  );
}

export default function TabLayout() {
  return (
    <Tabs
      screenOptions={{
        tabBarActiveTintColor:   C.teal,
        tabBarInactiveTintColor: C.labelSecondary,
        tabBarStyle: {
          backgroundColor: C.surface,
          borderTopColor:  C.border,
        },
        headerStyle: {
          backgroundColor: C.surface,
        },
        headerTintColor:  C.navy,
        headerTitleStyle: {
          fontWeight: '700',
          fontSize:   18,
          color:      C.navy,
        },
      }}
    >
      <Tabs.Screen
        name="index"
        options={{
          title:        'MedLog',
          headerRight:  () => <AddButton />,
          tabBarLabel:  'Daily',
          tabBarIcon:   ({ color, size }) => (
            <Ionicons name="calendar-outline" size={size} color={color} />
          ),
        }}
      />
      <Tabs.Screen
        name="medicines"
        options={{
          title:        'Medicines',
          headerRight:  () => <AddButton />,
          tabBarIcon:   ({ color, size }) => (
            <Ionicons name="list-outline" size={size} color={color} />
          ),
        }}
      />
      <Tabs.Screen
        name="reports"
        options={{
          title:      'Reports',
          tabBarIcon: ({ color, size }) => (
            <Ionicons name="document-text-outline" size={size} color={color} />
          ),
        }}
      />
      <Tabs.Screen
        name="settings"
        options={{
          title:      'Settings',
          tabBarIcon: ({ color, size }) => (
            <Ionicons name="settings-outline" size={size} color={color} />
          ),
        }}
      />
    </Tabs>
  );
}
