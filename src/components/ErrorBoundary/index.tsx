import React from 'react';
import { BugsnagErrorBoundary } from '@bugsnag/plugin-react';
import { BugsnagClient } from 'utils/Bugsnag';
import FallbackUI from './FallbackUi';

const ErrorBoundary: BugsnagErrorBoundary & { children?: React.ReactNode } =
  BugsnagClient.getPlugin('react')!.createErrorBoundary(React);

type ErrorProps = {
  children: React.ReactNode;
};
const ErrorComponent = ({ children }: ErrorProps) => {
  return <ErrorBoundary FallbackComponent={FallbackUI}>{children}</ErrorBoundary>;
};

export default ErrorComponent;
