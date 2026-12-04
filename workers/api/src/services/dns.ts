import type { DomainDnsRecord } from '../db/schema';
import type { Env } from '../types';

interface DohAnswer {
  name: string;
  type: number;
  TTL: number;
  data: string;
}

interface DohResponse {
  Status: number;
  Answer?: DohAnswer[];
}

export interface DnsRecordSeed {
  purpose: 'verification' | 'mx' | 'spf' | 'dkim' | 'dmarc';
  recordType: 'TXT' | 'MX' | 'CNAME';
  host: string;
  value: string;
  priority: number | null;
}

export interface DnsCheckResult {
  recordId: string;
  purpose: DnsRecordSeed['purpose'];
  verified: boolean;
  observedValues: string[];
}

function normalizeHost(host: string, domainName: string): string {
  if (host === '@') return domainName;
  if (host.endsWith(`.${domainName}`) || host === domainName) return host;
  return `${host}.${domainName}`;
}

function cleanTxtValue(raw: string): string {
  return raw.replace(/^"|"$/g, '').replace(/"\s*"/g, '').trim();
}

function cleanDomainTarget(raw: string): string {
  return raw.replace(/\.$/, '').trim().toLowerCase();
}

async function queryDoh(
  fqdn: string,
  recordType: 'TXT' | 'MX' | 'CNAME'
): Promise<string[]> {
  const url = `https://cloudflare-dns.com/dns-query?name=${encodeURIComponent(fqdn)}&type=${recordType}`;
  try {
    const res = await fetch(url, {
      headers: { Accept: 'application/dns-json' },
      signal: AbortSignal.timeout(5000),
    });
    if (!res.ok) return [];
    const payload = (await res.json()) as DohResponse;
    if (!Array.isArray(payload.Answer)) return [];

    return payload.Answer.map((ans) => {
      if (recordType === 'TXT') return cleanTxtValue(ans.data);
      if (recordType === 'MX') {
        const parts = ans.data.trim().split(/\s+/);
        return cleanDomainTarget(parts[parts.length - 1] ?? ans.data);
      }
      return cleanDomainTarget(ans.data);
    });
  } catch {
    return [];
  }
}

export function buildDefaultDnsRecords(
  domainName: string,
  verificationToken: string,
  env: Pick<Env, 'MAIL_MX_HOST' | 'MAIL_SPF_INCLUDE' | 'MAIL_DKIM_SELECTOR' | 'MAIL_DKIM_TARGET'>
): DnsRecordSeed[] {
  return [
    {
      purpose: 'verification',
      recordType: 'TXT',
      host: '@',
      value: verificationToken,
      priority: null,
    },
    {
      purpose: 'mx',
      recordType: 'MX',
      host: '@',
      value: env.MAIL_MX_HOST,
      priority: 10,
    },
    {
      purpose: 'spf',
      recordType: 'TXT',
      host: '@',
      value: `v=spf1 ${env.MAIL_SPF_INCLUDE} ~all`,
      priority: null,
    },
    {
      purpose: 'dkim',
      recordType: 'CNAME',
      host: `${env.MAIL_DKIM_SELECTOR}._domainkey`,
      value: env.MAIL_DKIM_TARGET,
      priority: null,
    },
    {
      purpose: 'dmarc',
      recordType: 'TXT',
      host: '_dmarc',
      value: `v=DMARC1; p=quarantine; rua=mailto:dmarc@${domainName}`,
      priority: null,
    },
  ];
}

function matchesExpectedRecord(
  record: DomainDnsRecord,
  observedValues: string[],
  env: Pick<Env, 'MAIL_SPF_INCLUDE'>
): boolean {
  const expectedLower = record.value.toLowerCase();

  switch (record.purpose) {
    case 'verification':
      return observedValues.some((val) => val.includes(record.value));
    case 'mx':
      return observedValues.some((val) => cleanDomainTarget(val) === cleanDomainTarget(expectedLower));
    case 'spf':
      return observedValues.some(
        (val) =>
          val.toLowerCase().includes('v=spf1') &&
          val.toLowerCase().includes(env.MAIL_SPF_INCLUDE.toLowerCase())
      );
    case 'dkim':
      return observedValues.some(
        (val) =>
          cleanDomainTarget(val) === cleanDomainTarget(expectedLower) ||
          val.toLowerCase().includes('v=dkim1')
      );
    case 'dmarc':
      return observedValues.some((val) => val.toLowerCase().startsWith('v=dmarc1'));
  }
}

export async function verifyDomainDnsRecords(
  domainName: string,
  records: DomainDnsRecord[],
  env: Pick<Env, 'MAIL_SPF_INCLUDE'>
): Promise<DnsCheckResult[]> {
  // Deduplicate DoH queries for records sharing the same (fqdn, recordType), e.g. root TXT
  const cache = new Map<string, Promise<string[]>>();

  const getValues = (fqdn: string, type: 'TXT' | 'MX' | 'CNAME') => {
    const key = `${type}:${fqdn}`;
    const existing = cache.get(key);
    if (existing) return existing;
    const promise = queryDoh(fqdn, type);
    cache.set(key, promise);
    return promise;
  };

  return Promise.all(
    records.map(async (record) => {
      const fqdn = normalizeHost(record.host, domainName);
      const observedValues = await getValues(fqdn, record.recordType);
      return {
        recordId: record.id,
        purpose: record.purpose,
        verified: matchesExpectedRecord(record, observedValues, env),
        observedValues,
      };
    })
  );
}
