import React from 'react';
import { Text } from 'react-native';
import { NavigationContainer } from '@react-navigation/native';
import { createNativeStackNavigator } from '@react-navigation/native-stack';
import { createBottomTabNavigator } from '@react-navigation/bottom-tabs';
import { colors, font } from '@/lib/theme';
import { MainTabParamList, RootStackParamList } from '@/navigation/types';

import HomeScreen from '@/screens/HomeScreen';
import OpportunityListScreen from '@/screens/OpportunityListScreen';
import OpportunityDetailScreen from '@/screens/OpportunityDetailScreen';
import AuthScreen from '@/screens/AuthScreen';
import VendorProfileScreen from '@/screens/VendorProfileScreen';
import OrganizerProfileScreen from '@/screens/OrganizerProfileScreen';
import SalesReportScreen from '@/screens/SalesReportScreen';
import VendorReviewScreen from '@/screens/VendorReviewScreen';
import EditRequestScreen from '@/screens/EditRequestScreen';
import MyPageScreen from '@/screens/MyPageScreen';

const Stack = createNativeStackNavigator<RootStackParamList>();
const Tab = createBottomTabNavigator<MainTabParamList>();

const tabIcon = (emoji: string) => ({ color }: { color: string }) =>
  <Text style={{ fontSize: 20, color }}>{emoji}</Text>;

function MainTabs() {
  return (
    <Tab.Navigator
      screenOptions={{
        headerShown: false,
        tabBarActiveTintColor: colors.primary,
        tabBarInactiveTintColor: colors.textLight,
        tabBarStyle: {
          height: 64,
          paddingBottom: 8,
          paddingTop: 6,
          borderTopColor: colors.border,
          backgroundColor: colors.white,
        },
        tabBarLabelStyle: { fontSize: font.tiny, fontWeight: '700' },
      }}
    >
      <Tab.Screen
        name="Home"
        component={HomeScreen}
        options={{ title: 'ホーム', tabBarIcon: tabIcon('🏠') }}
      />
      <Tab.Screen
        name="Search"
        component={OpportunityListScreen}
        options={{ title: '探す', tabBarIcon: tabIcon('🔍') }}
        initialParams={{ mode: 'search' }}
      />
      <Tab.Screen
        name="Recruit"
        component={OpportunityListScreen}
        options={{ title: '出店チャンス', tabBarIcon: tabIcon('🏪') }}
        initialParams={{ mode: 'recruit' }}
      />
      <Tab.Screen
        name="Favorites"
        component={OpportunityListScreen}
        options={{ title: 'お気に入り', tabBarIcon: tabIcon('♥') }}
        initialParams={{ mode: 'favorites' }}
      />
      <Tab.Screen
        name="MyPage"
        component={MyPageScreen}
        options={{ title: 'マイページ', tabBarIcon: tabIcon('👤') }}
      />
    </Tab.Navigator>
  );
}

const stackHeader = {
  headerStyle: { backgroundColor: colors.white },
  headerTintColor: colors.text,
  headerTitleStyle: { fontWeight: '800' as const },
  headerShadowVisible: false,
};

export default function RootNavigator() {
  return (
    <NavigationContainer>
      <Stack.Navigator screenOptions={stackHeader}>
        <Stack.Screen
          name="MainTabs"
          component={MainTabs}
          options={{ headerShown: false }}
        />
        <Stack.Screen
          name="OpportunityDetail"
          component={OpportunityDetailScreen}
          options={{ title: 'イベント詳細' }}
        />
        <Stack.Screen
          name="Auth"
          component={AuthScreen}
          options={{ title: 'ログイン / 新規登録', presentation: 'modal' }}
        />
        <Stack.Screen
          name="VendorProfile"
          component={VendorProfileScreen}
          options={{ title: '出店者プロフィール' }}
        />
        <Stack.Screen
          name="OrganizerProfile"
          component={OrganizerProfileScreen}
          options={{ title: '主催者プロフィール' }}
        />
        <Stack.Screen
          name="SalesReport"
          component={SalesReportScreen}
          options={{ title: '売上報告' }}
        />
        <Stack.Screen
          name="VendorReview"
          component={VendorReviewScreen}
          options={{ title: '出店レビュー' }}
        />
        <Stack.Screen
          name="EditRequest"
          component={EditRequestScreen}
          options={{ title: '修正依頼' }}
        />
      </Stack.Navigator>
    </NavigationContainer>
  );
}
