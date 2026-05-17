import { NavigationContainer } from '@react-navigation/native';
import { createBottomTabNavigator } from '@react-navigation/bottom-tabs';

import HomeScreen from '../screens/Home/HomeScreen';
import StudentsScreen from '../screens/Students/StudentsScreen';
import LessonsScreen from '../screens/Lessons/LessonsScreen';
import PaymentsScreen from '../screens/Payments/PaymentsScreen';

const Tab = createBottomTabNavigator();

export default function RootNavigator() {
  return (
    <NavigationContainer>
      <Tab.Navigator>
        <Tab.Screen name="الرئيسية" component={HomeScreen} />
        <Tab.Screen name="الطلاب" component={StudentsScreen} />
        <Tab.Screen name="الدروس" component={LessonsScreen} />
        <Tab.Screen name="المدفوعات" component={PaymentsScreen} />
      </Tab.Navigator>
    </NavigationContainer>
  );
}