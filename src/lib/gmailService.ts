import { initializeApp, getApps, getApp } from 'firebase/app';
import {
  getAuth,
  signInWithPopup,
  GoogleAuthProvider,
  onAuthStateChanged,
  User,
} from 'firebase/auth';
import firebaseConfig from '../../firebase-applet-config.json';

export const SCOPES = ['https://www.googleapis.com/auth/gmail.send'] as const;

const app = getApps().length > 0 ? getApp() : initializeApp(firebaseConfig);
const auth = getAuth(app);

const provider = new GoogleAuthProvider();
SCOPES.forEach((scope) => {
  provider.addScope(scope);
});
provider.setCustomParameters({ prompt: 'select_account' });

let isSigningIn = false;
// Keep OAuth access token strictly in memory (never in localStorage/sessionStorage)
let cachedAccessToken: string | null = null;

export interface GmailSendInput {
  to: string;
  subject: string;
  bodyText: string;
}

export interface GmailSendResult {
  ok: boolean;
  messageId?: string;
  errorCode?:
    | 'AUTH_REQUIRED'
    | 'AUTH_EXPIRED'
    | 'INVALID_EMAIL'
    | 'API_ERROR'
    | 'NETWORK_ERROR';
  errorMessage?: string;
}

const EMAIL_PATTERN =
  /^[^\s@<>()[\]\\,;:"']+@[^\s@<>()[\]\\,;:"']+\.[^\s@<>()[\]\\,;:"']{2,}$/;

function sanitizeHeaderValue(value: string): string {
  return value.replace(/[\r\n\0]+/g, ' ').trim();
}

function encodeBase64Utf8(input: string): string {
  const bytes = new TextEncoder().encode(input);
  let binary = '';
  const chunkSize = 0x8000;
  for (let i = 0; i < bytes.length; i += chunkSize) {
    const chunk = bytes.subarray(i, i + chunkSize);
    binary += String.fromCharCode(...chunk);
  }
  return btoa(binary);
}

function toBase64UrlAscii(ascii: string): string {
  return btoa(ascii).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '');
}

function wrapBase64(b64: string): string {
  const lines: string[] = [];
  for (let i = 0; i < b64.length; i += 76) {
    lines.push(b64.slice(i, i + 76));
  }
  return lines.join('\r\n');
}

export const initGmailAuth = (
  onConnected?: (user: User, token: string) => void,
  onDisconnected?: (user: User | null) => void
) => {
  return onAuthStateChanged(auth, (user: User | null) => {
    if (user && cachedAccessToken) {
      onConnected?.(user, cachedAccessToken);
    } else if (!isSigningIn) {
      cachedAccessToken = null;
      onDisconnected?.(user);
    }
  });
};

export const googleSignInGmail = async (): Promise<{
  user: User;
  accessToken: string;
}> => {
  try {
    isSigningIn = true;
    const result = await signInWithPopup(auth, provider);
    const credential = GoogleAuthProvider.credentialFromResult(result);
    if (!credential?.accessToken) {
      throw new Error('NO_ACCESS_TOKEN');
    }
    cachedAccessToken = credential.accessToken;
    return { user: result.user, accessToken: cachedAccessToken };
  } finally {
    isSigningIn = false;
  }
};

export const getGmailAccessToken = (): string | null => cachedAccessToken;

export const getCurrentGmailUser = (): User | null => auth.currentUser;

export const logoutGmail = async (): Promise<void> => {
  cachedAccessToken = null;
  await auth.signOut();
};

export const sendGmailReminder = async ({
  to,
  subject,
  bodyText,
}: GmailSendInput): Promise<GmailSendResult> => {
  const token = cachedAccessToken;
  if (!token) {
    return {
      ok: false,
      errorCode: 'AUTH_REQUIRED',
      errorMessage: 'Google Gmail authorization is required before sending.',
    };
  }

  const safeTo = sanitizeHeaderValue(to);
  if (!EMAIL_PATTERN.test(safeTo)) {
    return {
      ok: false,
      errorCode: 'INVALID_EMAIL',
      errorMessage: 'Invalid recipient email address.',
    };
  }

  const safeSubject = sanitizeHeaderValue(subject);
  const encodedSubject = `=?UTF-8?B?${encodeBase64Utf8(safeSubject)}?=`;
  const normalizedBody = bodyText.replace(/\r?\n/g, '\r\n');
  const encodedBody = wrapBase64(encodeBase64Utf8(normalizedBody));

  const mimeMessage = [
    `To: ${safeTo}`,
    `Subject: ${encodedSubject}`,
    'MIME-Version: 1.0',
    'Content-Type: text/plain; charset="UTF-8"',
    'Content-Transfer-Encoding: base64',
    '',
    encodedBody,
  ].join('\r\n');

  const raw = toBase64UrlAscii(mimeMessage);

  try {
    const res = await fetch(
      'https://gmail.googleapis.com/gmail/v1/users/me/messages/send',
      {
        method: 'POST',
        headers: {
          Authorization: `Bearer ${token}`,
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({ raw }),
      }
    );

    if (res.status === 401 || res.status === 403) {
      cachedAccessToken = null;
      let detail = '';
      try {
        const errJson = (await res.json()) as { error?: { message?: string } };
        detail = errJson.error?.message || '';
      } catch {
        // ignore parse error
      }
      return {
        ok: false,
        errorCode: 'AUTH_EXPIRED',
        errorMessage: detail || 'Google authorization expired or lacks Gmail send permission.',
      };
    }

    if (!res.ok) {
      let detail = `HTTP ${res.status}`;
      try {
        const errJson = (await res.json()) as { error?: { message?: string } };
        if (errJson.error?.message) {
          detail = errJson.error.message;
        }
      } catch {
        // ignore parse error
      }
      return {
        ok: false,
        errorCode: 'API_ERROR',
        errorMessage: detail,
      };
    }

    const data = (await res.json()) as { id?: string };
    return {
      ok: true,
      messageId: data.id,
    };
  } catch (err) {
    return {
      ok: false,
      errorCode: 'NETWORK_ERROR',
      errorMessage: err instanceof Error ? err.message : 'Network error',
    };
  }
};
