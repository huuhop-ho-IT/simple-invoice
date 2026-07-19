import { apiClient } from './api-client';
import type {
  LoginResponse,
  UserProfile,
  Invoice,
  InvoiceListResponse,
  CreateInvoicePayload,
  ListInvoicesParams,
} from '@/types';

export const authApi = {
  login: (email: string, password: string) =>
    apiClient.post<LoginResponse>('/auth/login', { email, password }).then((r) => r.data),

  me: () => apiClient.get<UserProfile>('/auth/me').then((r) => r.data),
};

export const invoicesApi = {
  list: (params: ListInvoicesParams) =>
    apiClient.get<InvoiceListResponse>('/invoices', { params }).then((r) => r.data),

  getById: (id: string) => apiClient.get<Invoice>(`/invoices/${id}`).then((r) => r.data),

  create: (payload: CreateInvoicePayload) =>
    apiClient.post<Invoice>('/invoices', payload).then((r) => r.data),
};
