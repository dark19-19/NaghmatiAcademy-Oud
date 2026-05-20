import { NavigationContainer } from '@react-navigation/native';
import { createBottomTabNavigator } from '@react-navigation/bottom-tabs';

import HomeScreen from '../screens/Home/HomeScreen';
import StudentsScreen from '../screens/Students/StudentsScreen';
import LessonsScreen from '../screens/Lessons/LessonsScreen';
import PaymentsScreen from '../screens/Payments/PaymentsScreen';
import { getTabBarIcon } from './config/tabIcons';

import {
  Ionicons,
} from '@expo/vector-icons';
import { colors } from '../theme';

const Tab = createBottomTabNavigator();

export default function RootNavigator() {
  return (
    <NavigationContainer>
      <Tab.Navigator screenOptions={({ route }) => ({
    headerShown: false,

    tabBarActiveTintColor:
      colors.primary,

    tabBarInactiveTintColor:
      colors.textSecondary,

    tabBarIcon: ({
      color,
      size,
    }) =>
      getTabBarIcon(
        route.name,
        color,
        size
      ),
  })}>
        <Tab.Screen name="الرئيسية" component={HomeScreen} />
        <Tab.Screen name="الطلاب" component={StudentsScreen} />
        <Tab.Screen name="الدروس" component={LessonsScreen} />
        <Tab.Screen name="المدفوعات" component={PaymentsScreen} />
      </Tab.Navigator>
    </NavigationContainer>
  );
}