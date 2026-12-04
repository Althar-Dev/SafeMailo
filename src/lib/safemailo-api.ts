import type { User } from 'firebase/auth';

const API_BASE_URL =
  process.env.NEXT_PUBLIC_SAFEMAILO_API_URL?.replace(/\/$/, '') || 'http://127.0.0.1:8787';

export interface DomainDto {
  id: string;
  ownerId: string;
  name: string;
  verificationToken: string;
  status: 'pending' | 'verified' | 'failed';
  isVerified: boolean;
  verifiedAt: string | null;
  createdAt: string;
  updatedAt: string;
}

export interface DomainDnsRecordDto {
  id: string;
  domainId: string;
  purpose: 'verification' | 'mx' | 'spf' | 'dkim' | 'dmarc';
  recordType: 'TXT' | 'MX' | 'CNAME';
  host: string;
  value: string;
  priority: number | null;
  isVerified: boolean;
  lastCheckedAt: string | null;
  createdAt: string;
}

export interface MailboxDto {
  id: string;
  ownerId?: string;
  domainId: string;
  localPart: string;
  address: string;
  displayName: string | null;
  isDefault: boolean;
  isActive: boolean;
  createdAt: string;
  domainName?: string;
  domainVerified?: boolean;
}

export interface DnsCheckResultDto {
  recordId: string;
  purpose: DomainDnsRecordDto['purpose'];
  verified: boolean;
  observedValues: string[];
}

async function apiFetch<T>(path: string, user: User, init?: RequestInit): Promise<T> {
  const token = await user.getIdToken();
  let res: Response;
  try {
    res = await fetch(`${API_BASE_URL}${path}`, {
      ...init,
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${token}`,
        ...init?.headers,
      },
    });
  } catch {
    throw new Error(
      `Cannot connect to SafeMailo API (${API_BASE_URL}). Make sure the Worker server is running (cd workers/api && npm run dev).`
    );
  }

  const data = await res.json().catch(() => null);
  if (!res.ok) {
    const message =
      (data && typeof data === 'object' && 'error' in data && typeof data.error === 'string'
        ? data.error
        : null) || `Request failed with status ${res.status}`;
    throw new Error(message);
  }

  return data as T;
}

export function listDomains(user: User) {
  return apiFetch<{ domains: DomainDto[] }>('/v1/domains', user);
}

export function createDomain(user: User, name: string) {
  return apiFetch<{ domain: DomainDto; dnsRecords: DomainDnsRecordDto[] }>('/v1/domains', user, {
    method: 'POST',
    body: JSON.stringify({ name }),
  });
}

export function getDomainDetail(user: User, id: string) {
  return apiFetch<{
    domain: DomainDto;
    dnsRecords: DomainDnsRecordDto[];
    mailboxes: MailboxDto[];
    mailConfig: { smtpHost: string; mxHost: string };
  }>(`/v1/domains/${encodeURIComponent(id)}`, user);
}

export function verifyDomain(user: User, id: string) {
  return apiFetch<{
    verified: boolean;
    domain: DomainDto;
    dnsRecords: DomainDnsRecordDto[];
    checks: DnsCheckResultDto[];
  }>(`/v1/domains/${encodeURIComponent(id)}/verify`, user, {
    method: 'POST',
  });
}

export function deleteDomain(user: User, id: string) {
  return apiFetch<{ deleted: boolean; id: string }>(
    `/v1/domains/${encodeURIComponent(id)}`,
    user,
    { method: 'DELETE' }
  );
}

export function listMailboxes(user: User) {
  return apiFetch<{ mailboxes: MailboxDto[] }>('/v1/mailboxes', user);
}

export function createMailbox(
  user: User,
  input: { domainId: string; localPart: string; displayName?: string; isDefault?: boolean }
) {
  return apiFetch<{ mailbox: MailboxDto }>('/v1/mailboxes', user, {
    method: 'POST',
    body: JSON.stringify(input),
  });
}

export function setDefaultMailbox(user: User, id: string) {
  return apiFetch<{ mailbox: MailboxDto }>(
    `/v1/mailboxes/${encodeURIComponent(id)}/default`,
    user,
    { method: 'PATCH' }
  );
}

export function deleteMailbox(user: User, id: string) {
  return apiFetch<{ deleted: boolean; id: string }>(
    `/v1/mailboxes/${encodeURIComponent(id)}`,
    user,
    { method: 'DELETE' }
  );
}
