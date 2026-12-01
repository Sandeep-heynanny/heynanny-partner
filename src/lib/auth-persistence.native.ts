import AsyncStorage from '@react-native-async-storage/async-storage';
import { getReactNativePersistence } from 'firebase/auth';

/** Keep customers signed in between app launches. */
export const authPersistence = getReactNativePersistence(AsyncStorage);
