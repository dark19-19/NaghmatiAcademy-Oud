import { NavigationContainer } from "@react-navigation/native";
import { createBottomTabNavigator } from "@react-navigation/bottom-tabs";

import HomeScreen from "../screens/Home/HomeScreen";
import StudentsScreen from "../screens/Students/StudentsScreen";
import LessonsScreen from "../screens/Lessons/LessonsScreen";
import PaymentsScreen from "../screens/Payments/PaymentsScreen";
import SettingsScreen from "../screens/Settings/SettingsScreen";
import { getTabBarIcon } from "./config/tabIcons";

import { colors } from "../theme";

import { View } from "react-native";

const Tab = createBottomTabNavigator();

export default function RootNavigator() {
  return (
    <NavigationContainer>
      <View style={{ flex: 1 }}>
        <Tab.Navigator
          screenOptions={({ route }) => ({
            headerShown: false,

            tabBarActiveTintColor: colors.primary,

            tabBarInactiveTintColor: colors.textSecondary,

            tabBarIcon: ({ color, size }) =>
              getTabBarIcon(route.name, color, size),
            tabBarStyle: {
              height: 70,

              paddingBottom: 10,

              paddingTop: 10,

              position: "absolute",

              overflow: "visible",
              borderTopWidth: 0,
              zIndex: 1,
            },
          })}
        >
          <Tab.Screen name="الرئيسية" component={HomeScreen} />
          <Tab.Screen name="الطلاب" component={StudentsScreen} />
          <Tab.Screen name="الدروس" component={LessonsScreen} />
          <Tab.Screen name="المدفوعات" component={PaymentsScreen} />
          <Tab.Screen name="الإعدادات" component={SettingsScreen} />
        </Tab.Navigator>
      </View>
    </NavigationContainer>
  );
}
