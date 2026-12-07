import {useQuery} from '@tanstack/react-query';
import {authService} from '@/services/auth/auth.service';

export const useTelegramUser = (enabled: boolean) =>
	useQuery({
		queryKey: ['auth', 'me'],
		queryFn: authService.getCurrentUser,
		enabled,
		retry: false,
		staleTime: Infinity,
	});
