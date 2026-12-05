/* eslint-disable @typescript-eslint/no-require-imports */
import type React from 'react';

jest.mock('@react-native-async-storage/async-storage', () => {
  const store = new Map<string, string>();
  return {
    __esModule: true,
    default: {
      getItem: jest.fn(async (key: string) => store.get(key) ?? null),
      setItem: jest.fn(async (key: string, value: string) => {
        store.set(key, value);
      }),
      removeItem: jest.fn(async (key: string) => {
        store.delete(key);
      }),
      multiRemove: jest.fn(async (keys: string[]) => {
        for (const k of keys) store.delete(k);
      }),
      clear: jest.fn(async () => {
        store.clear();
      }),
    },
  };
});

jest.mock('expo-haptics', () => ({
  impactAsync: jest.fn(async () => {}),
  selectionAsync: jest.fn(async () => {}),
  ImpactFeedbackStyle: { Light: 'light', Medium: 'medium', Heavy: 'heavy' },
}));

jest.mock('expo-network', () => ({
  getNetworkStateAsync: jest.fn(async () => ({
    isConnected: true,
    isInternetReachable: true,
  })),
  addNetworkStateListener: jest.fn(() => ({ remove: jest.fn() })),
}));

jest.mock('expo-web-browser', () => ({
  openBrowserAsync: jest.fn(async () => ({ type: 'opened' })),
}));

jest.mock('expo-file-system', () => ({
  Paths: { document: 'file:///mock-doc/' },
  Directory: jest.fn().mockImplementation(() => ({
    exists: true,
    uri: 'file:///mock-doc/tripare-images/',
    create: jest.fn(),
    list: jest.fn(() => []),
    delete: jest.fn(),
  })),
  File: Object.assign(
    jest.fn().mockImplementation((...args: unknown[]) => ({
      exists: false,
      size: 0,
      uri: `file:///mock-doc/${String(args[args.length - 1] ?? 'file.img')}`,
      delete: jest.fn(),
    })),
    {
      downloadFileAsync: jest.fn(async (url: string) => ({
        exists: true,
        size: 20480,
        uri: `file:///mock-doc/cached_${encodeURIComponent(url).slice(-12)}.img`,
        delete: jest.fn(),
      })),
    },
  ),
}));

jest.mock('react-native-gesture-handler', () => {
  const ReactLib = require('react');
  const { View } = require('react-native');
  return {
    GestureHandlerRootView: ({ children }: { children: React.ReactNode }) =>
      ReactLib.createElement(View, null, children),
    GestureDetector: ({ children }: { children: React.ReactNode }) => children,
    Gesture: {
      Pan: () => ({
        activeOffsetY: () => ({
          onUpdate: () => ({
            onEnd: () => ({}),
          }),
        }),
      }),
      Pinch: () => ({
        onUpdate: () => ({
          onEnd: () => ({}),
        }),
      }),
      Tap: () => ({
        numberOfTaps: () => ({
          onEnd: () => ({}),
        }),
      }),
      Simultaneous: () => ({}),
    },
  };
});

jest.mock('react-native-worklets', () => ({
  createSerializable: (v: unknown) => v,
  isSerializableRef: () => false,
  runOnJS: (fn: (...args: unknown[]) => unknown) => fn,
  runOnUI: (fn: (...args: unknown[]) => unknown) => fn,
  WorkletsModule: {},
}));

jest.mock('react-native-reanimated', () => {
  const { View, Text, Pressable } = require('react-native');
  return {
    __esModule: true,
    default: {
      createAnimatedComponent: (Comp: unknown) => Comp,
      View,
      Text,
      Pressable,
    },
    useSharedValue: (init: unknown) => ({ value: init }),
    useAnimatedStyle: (fn: () => Record<string, unknown>) => fn(),
    useReducedMotion: () => false,
    withTiming: (toValue: unknown) => toValue,
    withSpring: (toValue: unknown) => toValue,
    withSequence: (...vals: unknown[]) => vals[vals.length - 1],
    withRepeat: (val: unknown) => val,
    cancelAnimation: jest.fn(),
    runOnJS: (fn: (...args: unknown[]) => unknown) => fn,
    Easing: {
      in: (x: unknown) => x,
      out: (x: unknown) => x,
      inOut: (x: unknown) => x,
      cubic: (t: number) => t,
    },
  };
});

jest.mock('expo-image', () => {
  const ReactLib = require('react');
  const { View } = require('react-native');
  return {
    Image: (props: Record<string, unknown>) => ReactLib.createElement(View, props),
  };
});
