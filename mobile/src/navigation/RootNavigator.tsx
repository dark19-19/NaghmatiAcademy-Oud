import { NavigationContainer } from "@react-navigation/native";
import { createBottomTabNavigator } from "@react-navigation/bottom-tabs";

import HomeScreen from "../screens/Home/HomeScreen";
import LessonsScreen from "../screens/Lessons/LessonsScreen";
import SettingsScreen from "../screens/Settings/SettingsScreen";
import { getTabBarIcon } from "./config/tabIcons";
import CentralTabButton from "./components/CentralTabButton";

import { colors } from "../theme";

import { View } from "react-native";

const Tab = createBottomTabNavigator();

export default function RootNavigator() {
  return (
    <NavigationContainer>
      <View style={{ flex: 1 }}>
        <Tab.Navigator
          initialRouteName="الدروس"
          screenOptions={({ route }) => ({
            headerShown: false,

            tabBarActiveTintColor: colors.primary,

            tabBarInactiveTintColor: colors.textSecondary,

            tabBarIcon: ({ color, size }) =>
              getTabBarIcon(route.name, color, size),
            tabBarStyle: {
              height: 50,

              paddingBottom: 10,

              position: "absolute",
            },
          })}
        >
          <Tab.Screen name="إحصائيات" component={HomeScreen} />
          <Tab.Screen
            name="الدروس"
            component={LessonsScreen}
            options={{
              tabBarButton: (props) => <CentralTabButton {...props} />,
              tabBarLabel: () => null,
            }}
          />
          <Tab.Screen name="الإعدادات" component={SettingsScreen} />
        </Tab.Navigator>
      </View>
    </NavigationContainer>
  );
}
