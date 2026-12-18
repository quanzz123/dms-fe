import { mutationOptions } from '@tanstack/react-query';
import { getQueryClient } from '@/lib/query-client';
import { accountKeys } from './queries';
import {
  activateAccount,
  changeAccountPassword,
  changeMyPassword,
  createAccount,
  deactivateAccount,
  deleteAccount,
  updateAccount
} from './service';
import type {
  ChangeAccountPasswordPayload,
  ChangeMyPasswordPayload,
  CreateAccountPayload,
  UpdateAccountPayload
} from './types';

const invalidateAccounts = () => getQueryClient().invalidateQueries({ queryKey: accountKeys.all });

export const createAccountMutation = mutationOptions({
  mutationFn: (data: CreateAccountPayload) => createAccount(data),
  onSettled: invalidateAccounts
});

export const updateAccountMutation = mutationOptions({
  mutationFn: ({ id, values }: { id: number; values: UpdateAccountPayload }) =>
    updateAccount(id, values),
  onSettled: invalidateAccounts
});

export const deleteAccountMutation = mutationOptions({
  mutationFn: (id: number) => deleteAccount(id),
  onSettled: invalidateAccounts
});

export const activateAccountMutation = mutationOptions({
  mutationFn: (id: number) => activateAccount(id),
  onSettled: invalidateAccounts
});

export const deactivateAccountMutation = mutationOptions({
  mutationFn: (id: number) => deactivateAccount(id),
  onSettled: invalidateAccounts
});

export const changeAccountPasswordMutation = mutationOptions({
  mutationFn: ({ id, values }: { id: number; values: ChangeAccountPasswordPayload }) =>
    changeAccountPassword(id, values)
});

export const changeMyPasswordMutation = mutationOptions({
  mutationFn: (data: ChangeMyPasswordPayload) => changeMyPassword(data)
});
