import { mutationOptions } from '@tanstack/react-query';
import { getQueryClient } from '@/lib/query-client';
import { customerKeys } from './queries';
import { hideCustomerNote, pinCustomerNote, showCustomerNote, unpinCustomerNote } from './service';

const invalidateCustomers = () =>
  getQueryClient().invalidateQueries({ queryKey: customerKeys.all });

export const pinCustomerNoteMutation = mutationOptions({
  mutationFn: (noteId: number) => pinCustomerNote(noteId),
  onSettled: invalidateCustomers
});

export const unpinCustomerNoteMutation = mutationOptions({
  mutationFn: (noteId: number) => unpinCustomerNote(noteId),
  onSettled: invalidateCustomers
});

export const hideCustomerNoteMutation = mutationOptions({
  mutationFn: (noteId: number) => hideCustomerNote(noteId),
  onSettled: invalidateCustomers
});

export const showCustomerNoteMutation = mutationOptions({
  mutationFn: (noteId: number) => showCustomerNote(noteId),
  onSettled: invalidateCustomers
});
