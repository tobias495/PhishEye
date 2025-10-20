import { RiskFactor } from '../lib/supabaseClient';

export type PhishingDetectionResult = {
  isPhishing: boolean;
  confidenceScore: number;
  riskFactors: RiskFactor[];
};

const SUSPICIOUS_KEYWORDS = [
  'verify', 'account', 'suspend', 'update', 'confirm', 'secure', 'urgent',
  'click', 'login', 'password', 'credit', 'bank', 'paypal', 'prize', 'winner',
  'free', 'gift', 'limited', 'expire', 'act now', 'claim', 'refund'
];

const SUSPICIOUS_TLDS = [
  '.xyz', '.top', '.work', '.click', '.loan', '.download', '.racing',
  '.accountant', '.science', '.party', '.gq', '.ga', '.cf', '.ml', '.tk'
];

const LEGITIMATE_DOMAINS = [
  'google.com', 'microsoft.com', 'apple.com', 'amazon.com', 'facebook.com',
  'twitter.com', 'linkedin.com', 'github.com', 'youtube.com', 'netflix.com'
];

export function detectPhishing(url: string): PhishingDetectionResult {
  const riskFactors: RiskFactor[] = [];
  let riskScore = 0;

  try {
    const urlObj = new URL(url);
    const hostname = urlObj.hostname.toLowerCase();
    const pathname = urlObj.pathname.toLowerCase();
    const fullUrl = url.toLowerCase();

    if (!urlObj.protocol.startsWith('https')) {
      riskFactors.push({
        type: 'insecure_connection',
        description: 'URL uses HTTP instead of HTTPS',
        severity: 'high'
      });
      riskScore += 25;
    }

    if (hostname.split('.').length > 3) {
      riskFactors.push({
        type: 'excessive_subdomains',
        description: 'URL contains suspicious number of subdomains',
        severity: 'medium'
      });
      riskScore += 15;
    }

    const tld = '.' + hostname.split('.').pop();
    if (SUSPICIOUS_TLDS.includes(tld)) {
      riskFactors.push({
        type: 'suspicious_tld',
        description: `Suspicious top-level domain: ${tld}`,
        severity: 'high'
      });
      riskScore += 30;
    }

    if (hostname.includes('-')) {
      const parts = hostname.split('-');
      const hasLegitDomainInSubdomain = LEGITIMATE_DOMAINS.some(domain =>
        parts.some(part => part.includes(domain.replace('.com', '')))
      );
      if (hasLegitDomainInSubdomain) {
        riskFactors.push({
          type: 'domain_impersonation',
          description: 'URL may be impersonating a legitimate service',
          severity: 'high'
        });
        riskScore += 35;
      }
    }

    if (urlObj.username || urlObj.password) {
      riskFactors.push({
        type: 'embedded_credentials',
        description: 'URL contains embedded username or password',
        severity: 'high'
      });
      riskScore += 30;
    }

    if (hostname.match(/\d+\.\d+\.\d+\.\d+/)) {
      riskFactors.push({
        type: 'ip_address',
        description: 'URL uses IP address instead of domain name',
        severity: 'high'
      });
      riskScore += 25;
    }

    const suspiciousKeywordCount = SUSPICIOUS_KEYWORDS.filter(keyword =>
      fullUrl.includes(keyword)
    ).length;

    if (suspiciousKeywordCount >= 3) {
      riskFactors.push({
        type: 'suspicious_keywords',
        description: `URL contains ${suspiciousKeywordCount} suspicious keywords`,
        severity: 'high'
      });
      riskScore += 20;
    } else if (suspiciousKeywordCount >= 1) {
      riskFactors.push({
        type: 'suspicious_keywords',
        description: `URL contains suspicious keywords`,
        severity: 'medium'
      });
      riskScore += 10;
    }

    if (url.length > 100) {
      riskFactors.push({
        type: 'excessive_length',
        description: 'URL is unusually long',
        severity: 'low'
      });
      riskScore += 5;
    }

    if (urlObj.searchParams.toString().length > 200) {
      riskFactors.push({
        type: 'suspicious_parameters',
        description: 'URL has excessive query parameters',
        severity: 'medium'
      });
      riskScore += 10;
    }

    if (hostname.includes('@')) {
      riskFactors.push({
        type: 'url_obfuscation',
        description: 'URL uses @ symbol for obfuscation',
        severity: 'high'
      });
      riskScore += 30;
    }

    const shortenedServices = ['bit.ly', 'tinyurl.com', 'goo.gl', 't.co', 'ow.ly'];
    if (shortenedServices.some(service => hostname.includes(service))) {
      riskFactors.push({
        type: 'url_shortener',
        description: 'URL uses a shortening service',
        severity: 'medium'
      });
      riskScore += 15;
    }

    const isLegitimate = LEGITIMATE_DOMAINS.some(domain =>
      hostname === domain || hostname.endsWith('.' + domain)
    );

    if (isLegitimate && riskScore < 20) {
      riskScore = Math.max(0, riskScore - 20);
    }

  } catch (error) {
    riskFactors.push({
      type: 'invalid_url',
      description: 'URL format is invalid or malformed',
      severity: 'high'
    });
    riskScore = 100;
  }

  const confidenceScore = Math.min(100, Math.max(0, riskScore));
  const isPhishing = confidenceScore >= 50;

  return {
    isPhishing,
    confidenceScore,
    riskFactors
  };
}

export const quizQuestions = [
  {
    id: 1,
    url: 'https://paypal-secure-login.xyz/verify',
    isPhishing: true,
    explanation: 'This is phishing. It uses a suspicious TLD (.xyz) and impersonates PayPal with suspicious keywords.'
  },
  {
    id: 2,
    url: 'https://amazon.com/deals',
    isPhishing: false,
    explanation: 'This is legitimate. It\'s the official Amazon domain with HTTPS.'
  },
  {
    id: 3,
    url: 'http://192.168.1.1/admin',
    isPhishing: true,
    explanation: 'This is suspicious. It uses HTTP (not HTTPS) and an IP address instead of a proper domain.'
  },
  {
    id: 4,
    url: 'https://secure-microsoft-account-verify.com',
    isPhishing: true,
    explanation: 'This is phishing. It impersonates Microsoft and uses suspicious keywords like "verify".'
  },
  {
    id: 5,
    url: 'https://github.com/repository',
    isPhishing: false,
    explanation: 'This is legitimate. It\'s the official GitHub domain with HTTPS.'
  },
  {
    id: 6,
    url: 'https://bit.ly/3xYz9Qw',
    isPhishing: true,
    explanation: 'This is suspicious. URL shorteners hide the real destination and could lead anywhere.'
  },
  {
    id: 7,
    url: 'https://apple.com-security-alert.top/login',
    isPhishing: true,
    explanation: 'This is phishing. It uses a suspicious TLD (.top) and tries to impersonate Apple.'
  },
  {
    id: 8,
    url: 'https://netflix.com/browse',
    isPhishing: false,
    explanation: 'This is legitimate. It\'s the official Netflix domain with HTTPS.'
  },
  {
    id: 9,
    url: 'https://user:password@example.com/login',
    isPhishing: true,
    explanation: 'This is suspicious. It contains embedded credentials in the URL, which is never legitimate.'
  },
  {
    id: 10,
    url: 'https://linkedin.com/jobs',
    isPhishing: false,
    explanation: 'This is legitimate. It\'s the official LinkedIn domain with HTTPS.'
  }
];
