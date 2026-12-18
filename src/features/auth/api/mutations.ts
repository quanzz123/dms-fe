import { mutationOptions } from '@tanstack/react-query';
import { login, logout } from './service';

export const loginMutation = mutationOptions({
  mutationFn: login
});

export const logoutMutation = mutationOptions({
  mutationFn: logout
});
