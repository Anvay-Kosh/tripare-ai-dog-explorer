import React from 'react';
import { StyleSheet, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { ErrorState } from '@/components/ui/States';
import { lightPalette } from '@/theme/colors';

interface ErrorBoundaryProps {
  children: React.ReactNode;
  fallbackTitle?: string;
  onReset?: () => void;
}

interface ErrorBoundaryState {
  hasError: boolean;
  errorMessage: string | null;
}

export class ErrorBoundary extends React.Component<ErrorBoundaryProps, ErrorBoundaryState> {
  constructor(props: ErrorBoundaryProps) {
    super(props);
    this.state = { hasError: false, errorMessage: null };
  }

  static getDerivedStateFromError(error: unknown): ErrorBoundaryState {
    return {
      hasError: true,
      errorMessage: error instanceof Error ? error.message : 'An unexpected error occurred.',
    };
  }

  override componentDidCatch(error: unknown) {
    console.error('[ErrorBoundary]', error);
  }

  private handleReset = () => {
    this.setState({ hasError: false, errorMessage: null });
    this.props.onReset?.();
  };

  override render() {
    if (this.state.hasError) {
      return (
        <SafeAreaView style={[styles.container, { backgroundColor: lightPalette.background }]}>
          <View style={styles.inner}>
            <ErrorState
              title={this.props.fallbackTitle ?? 'Something went wrong'}
              message={
                this.state.errorMessage ??
                'Please try reloading this view. Your saved breed library remains safe.'
              }
              actionLabel="Retry"
              onRetry={this.handleReset}
            />
          </View>
        </SafeAreaView>
      );
    }
    return this.props.children;
  }
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  inner: {
    flex: 1,
    justifyContent: 'center',
  },
});
