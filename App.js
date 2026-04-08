import React from 'react';
import { Platform } from 'react-native';
import { NavigationContainer, DefaultTheme } from '@react-navigation/native';
import { createNativeStackNavigator } from '@react-navigation/native-stack';

import HomeScreen from './src/screens/HomeScreen';
import BookListScreen from './src/screens/BookListScreen';
import ChapterListScreen from './src/screens/ChapterListScreen';
import VerseListScreen from './src/screens/VerseListScreen';
import VerseDetailScreen from './src/screens/VerseDetailScreen';
import InfoScreen from './src/screens/InfoScreen';

const Stack = createNativeStackNavigator();

const AppTheme = {
  ...DefaultTheme,
  colors: {
    ...DefaultTheme.colors,
    primary: '#C9A96E',
    background: '#0A0A0B',
    card: '#141416',
    text: '#F0EFEB',
    border: '#1E1E22',
    notification: '#C9A96E',
  },
};

const screenOptions = {
  headerShown: false,
  animation: 'slide_from_right',
};

// Web linking config for browser back button support
const linking = Platform.OS === 'web' ? {
  config: {
    screens: {
      Home: '',
      BookList: 'books/:testament',
      ChapterList: 'book/:bookId',
      VerseList: 'read/:bookId/:chapter',
      VerseDetail: 'verse/:bookId/:chapter/:verse',
      Info: 'info',
    },
  },
} : undefined;

export default function App() {
  return (
    <NavigationContainer theme={AppTheme} linking={linking}>
      <Stack.Navigator screenOptions={screenOptions}>
        <Stack.Screen name="Home" component={HomeScreen} />
        <Stack.Screen name="BookList" component={BookListScreen} />
        <Stack.Screen name="ChapterList" component={ChapterListScreen} />
        <Stack.Screen name="VerseList" component={VerseListScreen} />
        <Stack.Screen name="VerseDetail" component={VerseDetailScreen} />
        <Stack.Screen name="Info" component={InfoScreen} />
      </Stack.Navigator>
    </NavigationContainer>
  );
}
