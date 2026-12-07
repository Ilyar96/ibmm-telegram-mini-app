'use client';

import {Component, ErrorInfo} from 'react';
import {ErrorBoundaryProps, ErrorBoundaryState} from './ErrorBoundary.props';
import {ErrorMessage} from '@/components';

class ErrorBoundary extends Component<ErrorBoundaryProps, ErrorBoundaryState> {
	constructor(props: ErrorBoundaryProps) {
		super(props);
		this.state = {
			error: null,
		};
	}

	static getDerivedStateFromError(error: Error): ErrorBoundaryState {
		return {error};
	}

	componentDidCatch(error: Error, errorInfo: ErrorInfo) {
		console.error('ErrorBoundary caught an error:', error, errorInfo);
	}

	render() {
		const {error} = this.state;

		if (error) {
			return <ErrorMessage />;
		}

		return this.props.children;
	}
}

export default ErrorBoundary;
