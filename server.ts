import 'dotenv/config';
import express from 'express';
import type { Request, Response, NextFunction } from 'express';
import crypto from 'node:crypto';
import fs from 'node:fs';
import path from 'node:path';
import { createServer as createViteServer } from 'vite';

export type AccountRole = 'patient' | 'doctor';

export interface PublicAuthUser {
  id: string;
  fullName: string;
  email: string;
  role: AccountRole;
  dni: string;
  phone: string;
  specialty?: string;
  patientId?: string;
  createdAt: string;
}

interface StoredAuthUser extends PublicAuthUser {
  passwordHash: string;
}

interface AuthStoreData {
  doctorAccessCodeHash?: string;
  users: StoredAuthUser[];
}

interface TokenPayload {
  sub: string;
  email: string;
  role: AccountRole;
  jti: string;
  exp: number;
}

const PORT = Number(process.env.PORT) || 3000;
const IS_PRODUCTION = process.env.NODE_ENV === 'production';
const TOKEN_TTL_MS = 1000 * 60 * 60 * 24; // 24 hours

const SESSION_SECRET =
  process.env.SESSION_SECRET && process.env.SESSION_SECRET.trim().length >= 16
    ? process.env.SESSION_SECRET.trim()
    : crypto.randomBytes(32).toString('hex');

const BASE_DATA_DIR = path.resolve(process.cwd(), '.data');
const AUTH_STORE_FILE = path.resolve(BASE_DATA_DIR, 'dentisflow-auth.json');
const CLINIC_STORE_FILE = path.resolve(BASE_DATA_DIR, 'dentisflow-clinic.json');

if (
  !AUTH_STORE_FILE.startsWith(BASE_DATA_DIR + path.sep) ||
  !CLINIC_STORE_FILE.startsWith(BASE_DATA_DIR + path.sep)
) {
  throw new Error('Invalid data store path boundary');
}

interface ClinicStoreData {
  demoSeeded: boolean;
  patients: Record<string, unknown>[];
  appointments: Record<string, unknown>[];
}

const revokedJtis = new Set<string>();
const rateBuckets = new Map<string, number[]>();

function readAuthStore(): AuthStoreData {
  try {
    if (!fs.existsSync(AUTH_STORE_FILE)) {
      return { users: [] };
    }
    const raw = fs.readFileSync(AUTH_STORE_FILE, 'utf8');
    const parsed = JSON.parse(raw) as Partial<AuthStoreData>;
    return {
      doctorAccessCodeHash:
        typeof parsed.doctorAccessCodeHash === 'string' ? parsed.doctorAccessCodeHash : undefined,
      users: Array.isArray(parsed.users) ? parsed.users : [],
    };
  } catch {
    return { users: [] };
  }
}

function writeAuthStore(data: AuthStoreData): void {
  fs.mkdirSync(BASE_DATA_DIR, { recursive: true });
  const tempPath = `${AUTH_STORE_FILE}.tmp`;
  fs.writeFileSync(tempPath, JSON.stringify(data, null, 2), { encoding: 'utf8', mode: 0o600 });
  fs.renameSync(tempPath, AUTH_STORE_FILE);
}

function readClinicStore(): ClinicStoreData {
  try {
    if (!fs.existsSync(CLINIC_STORE_FILE)) {
      return { demoSeeded: false, patients: [], appointments: [] };
    }
    const raw = fs.readFileSync(CLINIC_STORE_FILE, 'utf8');
    const parsed = JSON.parse(raw) as Partial<ClinicStoreData>;
    return {
      demoSeeded: Boolean(parsed.demoSeeded),
      patients: Array.isArray(parsed.patients) ? (parsed.patients as Record<string, unknown>[]) : [],
      appointments: Array.isArray(parsed.appointments)
        ? (parsed.appointments as Record<string, unknown>[])
        : [],
    };
  } catch {
    return { demoSeeded: false, patients: [], appointments: [] };
  }
}

function writeClinicStore(data: ClinicStoreData): void {
  fs.mkdirSync(BASE_DATA_DIR, { recursive: true });
  const tempPath = `${CLINIC_STORE_FILE}.tmp`;
  fs.writeFileSync(tempPath, JSON.stringify(data, null, 2), { encoding: 'utf8', mode: 0o600 });
  fs.renameSync(tempPath, CLINIC_STORE_FILE);
}

const FDI_TEETH = [
  18, 17, 16, 15, 14, 13, 12, 11,
  21, 22, 23, 24, 25, 26, 27, 28,
  48, 47, 46, 45, 44, 43, 42, 41,
  31, 32, 33, 34, 35, 36, 37, 38,
];

function createInitialOdontogramServer(): Record<number, { id: number; surfaces: Record<string, never> }> {
  const map: Record<number, { id: number; surfaces: Record<string, never> }> = {};
  for (const id of FDI_TEETH) {
    map[id] = { id, surfaces: {} };
  }
  return map;
}

function isPatientOwnedByUser(pat: Record<string, unknown>, user: StoredAuthUser): boolean {
  const email = typeof pat.email === 'string' ? pat.email.trim().toLowerCase() : '';
  return (
    pat.accountUserId === user.id ||
    (Boolean(user.patientId) && pat.id === user.patientId) ||
    (Boolean(email) && email === user.email)
  );
}

function isAppointmentOwnedByUser(apt: Record<string, unknown>, user: StoredAuthUser): boolean {
  const email = typeof apt.patientEmail === 'string' ? apt.patientEmail.trim().toLowerCase() : '';
  return (
    apt.accountUserId === user.id ||
    (Boolean(user.patientId) && apt.patientId === user.patientId) ||
    (Boolean(email) && email === user.email)
  );
}

function ensurePatientForAuthUser(
  user: StoredAuthUser,
  clinicStore: ClinicStoreData
): { patient: Record<string, unknown>; changed: boolean } {
  const existing = clinicStore.patients.find((p) => isPatientOwnedByUser(p, user));
  if (existing) {
    let changed = false;
    if (existing.accountUserId !== user.id) {
      existing.accountUserId = user.id;
      changed = true;
    }
    if (!existing.email) {
      existing.email = user.email;
      changed = true;
    }
    return { patient: existing, changed };
  }

  const newPat: Record<string, unknown> = {
    id: user.patientId || `pat-${user.id}`,
    accountUserId: user.id,
    recordNumber: `EXP-2026-${String(clinicStore.patients.length + 50).padStart(3, '0')}`,
    fullName: user.fullName,
    dni: user.dni || `ID-${user.id.slice(-6).toUpperCase()}`,
    email: user.email,
    phone: user.phone || 'Sin teléfono',
    birthDate: '1995-05-15',
    gender: 'Otro',
    address: 'Dirección pendiente',
    insuranceProvider: 'Particular',
    emergencyContact: {
      name: 'No asignado',
      phone: user.phone || 'Sin teléfono',
      relation: 'General',
    },
    flowStatus: 'en_sala_espera',
    currentRoom: 'Sin asignar',
    assignedDentistId: 'dentist-1',
    medicalBackground: {
      allergies: [],
      systemicDiseases: [],
      currentMedications: [],
      bleedingDisorders: false,
      pregnancy: false,
      hypertension: false,
      diabetes: false,
      smoker: false,
      bruxism: false,
    },
    odontogram: createInitialOdontogramServer(),
    clinicalHistory: [],
    treatmentPlan: [],
    prescriptions: [],
    xrays: [],
    interconsultations: [],
    invoices: [],
    surveys: [],
  };

  clinicStore.patients.unshift(newPat);
  return { patient: newPat, changed: true };
}

function linkRecordsToMatchingAccounts(
  patients: Record<string, unknown>[],
  appointments: Record<string, unknown>[],
  authUsers: StoredAuthUser[]
): void {
  const userByEmail = new Map<string, StoredAuthUser>();
  for (const u of authUsers) {
    userByEmail.set(u.email.toLowerCase(), u);
  }
  for (const p of patients) {
    const email = typeof p.email === 'string' ? p.email.trim().toLowerCase() : '';
    const matched = email ? userByEmail.get(email) : undefined;
    if (matched && !p.accountUserId) {
      p.accountUserId = matched.id;
    }
  }
  for (const a of appointments) {
    const email = typeof a.patientEmail === 'string' ? a.patientEmail.trim().toLowerCase() : '';
    const matched = email ? userByEmail.get(email) : undefined;
    if (matched && !a.accountUserId) {
      a.accountUserId = matched.id;
    }
  }
}

function hashSecret(plain: string): string {
  const salt = crypto.randomBytes(16).toString('hex');
  const derived = crypto.scryptSync(plain, salt, 64).toString('hex');
  return `${salt}:${derived}`;
}

function verifySecret(plain: string, storedHash: string): boolean {
  const parts = storedHash.split(':');
  if (parts.length !== 2) return false;
  const [salt, hashHex] = parts;
  if (!salt || !hashHex) return false;
  try {
    const derivedBuf = crypto.scryptSync(plain, salt, 64);
    const storedBuf = Buffer.from(hashHex, 'hex');
    if (derivedBuf.length !== storedBuf.length) return false;
    return crypto.timingSafeEqual(derivedBuf, storedBuf);
  } catch {
    return false;
  }
}

function verifyConstantTimeString(a: string, b: string): boolean {
  const hashA = crypto.createHash('sha256').update(a).digest();
  const hashB = crypto.createHash('sha256').update(b).digest();
  return crypto.timingSafeEqual(hashA, hashB);
}

function toPublicUser(user: StoredAuthUser): PublicAuthUser {
  return {
    id: user.id,
    fullName: user.fullName,
    email: user.email,
    role: user.role,
    dni: user.dni,
    phone: user.phone,
    specialty: user.specialty,
    patientId: user.patientId,
    createdAt: user.createdAt,
  };
}

function signToken(user: StoredAuthUser): string {
  const payload: TokenPayload = {
    sub: user.id,
    email: user.email,
    role: user.role,
    jti: crypto.randomUUID(),
    exp: Date.now() + TOKEN_TTL_MS,
  };
  const headerB64 = Buffer.from(JSON.stringify({ alg: 'HS256', typ: 'JWT' })).toString('base64url');
  const payloadB64 = Buffer.from(JSON.stringify(payload)).toString('base64url');
  const sig = crypto
    .createHmac('sha256', SESSION_SECRET)
    .update(`${headerB64}.${payloadB64}`)
    .digest('base64url');
  return `${headerB64}.${payloadB64}.${sig}`;
}

function verifyToken(token: string): TokenPayload | null {
  const parts = token.split('.');
  if (parts.length !== 3) return null;
  const [headerB64, payloadB64, sigB64] = parts;
  if (!headerB64 || !payloadB64 || !sigB64) return null;

  const expectedSig = crypto
    .createHmac('sha256', SESSION_SECRET)
    .update(`${headerB64}.${payloadB64}`)
    .digest('base64url');

  const sigBuf = Buffer.from(sigB64);
  const expectedBuf = Buffer.from(expectedSig);
  if (sigBuf.length !== expectedBuf.length || !crypto.timingSafeEqual(sigBuf, expectedBuf)) {
    return null;
  }

  try {
    const parsed = JSON.parse(Buffer.from(payloadB64, 'base64url').toString('utf8')) as TokenPayload;
    if (!parsed.sub || !parsed.jti || typeof parsed.exp !== 'number') return null;
    if (parsed.exp <= Date.now()) return null;
    if (revokedJtis.has(parsed.jti)) return null;
    return parsed;
  } catch {
    return null;
  }
}

function extractBearerToken(req: Request): string | null {
  const header = req.headers.authorization;
  if (typeof header !== 'string' || !header.startsWith('Bearer ')) return null;
  const token = header.slice(7).trim();
  return token || null;
}

function authRateLimit(req: Request, res: Response, next: NextFunction): void {
  const ip = req.ip || 'unknown';
  const now = Date.now();
  const windowMs = 15 * 60 * 1000;
  const recent = (rateBuckets.get(ip) || []).filter((ts) => now - ts < windowMs);
  if (recent.length >= 25) {
    res.status(429).json({ code: 'TOO_MANY_ATTEMPTS', error: 'Too many authentication attempts. Try again later.' });
    return;
  }
  recent.push(now);
  rateBuckets.set(ip, recent);
  next();
}

const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
const DATE_REGEX = /^\d{4}-\d{2}-\d{2}$/;
const TIME_REGEX = /^\d{2}:\d{2}$/;
const VALID_APT_CHANNELS = new Set(['portal_en_linea', 'llamada_telefonica', 'recepcion_clinica']);
const VALID_APT_STATUSES = new Set(['confirmada', 'en_sala', 'en_atencion', 'finalizada', 'cancelada']);

function sanitizePreIntake(raw: unknown): Record<string, unknown> | undefined {
  if (!raw || typeof raw !== 'object') return undefined;
  const obj = raw as Record<string, unknown>;
  const painNum = typeof obj.painLevel === 'number' && Number.isFinite(obj.painLevel)
    ? Math.max(0, Math.min(10, Math.round(obj.painLevel)))
    : 0;
  const conditions = Array.isArray(obj.medicalConditions)
    ? obj.medicalConditions
        .filter((item): item is string => typeof item === 'string')
        .map((s) => s.trim().slice(0, 120))
        .filter(Boolean)
        .slice(0, 15)
    : [];
  return {
    submittedAt:
      typeof obj.submittedAt === 'string'
        ? obj.submittedAt.trim().slice(0, 32)
        : new Date().toISOString().replace('T', ' ').slice(0, 16),
    reasonForVisit:
      typeof obj.reasonForVisit === 'string' ? obj.reasonForVisit.trim().slice(0, 500) : '',
    painLevel: painNum,
    bleedingGums: Boolean(obj.bleedingGums),
    toothSensitivity: Boolean(obj.toothSensitivity),
    anestheticBadReaction: Boolean(obj.anestheticBadReaction),
    medicalConditions: conditions,
    consentAccepted: Boolean(obj.consentAccepted),
  };
}

function getEnvDoctorCode(): string {
  return (process.env.DOCTOR_ACCESS_CODE || '').trim();
}

function authenticateRequest(req: Request, res: Response): StoredAuthUser | null {
  const token = extractBearerToken(req);
  const payload = token ? verifyToken(token) : null;
  if (!payload) {
    res.status(401).json({ code: 'UNAUTHORIZED', error: 'Authentication required.' });
    return null;
  }
  const store = readAuthStore();
  const user = store.users.find((u) => u.id === payload.sub);
  if (!user) {
    res.status(401).json({ code: 'UNAUTHORIZED', error: 'Account not found.' });
    return null;
  }
  return user;
}

function requireDoctor(req: Request, res: Response): StoredAuthUser | null {
  const user = authenticateRequest(req, res);
  if (!user) return null;
  if (user.role !== 'doctor') {
    res.status(403).json({ code: 'FORBIDDEN', error: 'Doctor role required.' });
    return null;
  }
  return user;
}

async function startServer(): Promise<void> {
  const app = express();
  app.disable('x-powered-by');
  app.use(express.json({ limit: '2mb' }));
  app.use((err: unknown, _req: Request, res: Response, next: NextFunction) => {
    if (err instanceof SyntaxError) {
      res.status(400).json({ code: 'INVALID_INPUT', error: 'Invalid JSON payload.' });
      return;
    }
    next(err);
  });

  app.get('/api/health', (_req: Request, res: Response) => {
    res.json({ ok: true });
  });

  app.get('/api/auth/status', (_req: Request, res: Response) => {
    const store = readAuthStore();
    const envDoctorCode = getEnvDoctorCode();
    const hasDoctorCodeConfigured = Boolean(envDoctorCode || store.doctorAccessCodeHash);
    res.json({
      doctorClaimRequired: !hasDoctorCodeConfigured,
      hasDoctorCodeConfigured,
    });
  });

  app.post('/api/auth/register', authRateLimit, (req: Request, res: Response) => {
    const body = (req.body && typeof req.body === 'object' ? req.body : {}) as Record<string, unknown>;
    const fullName = typeof body.fullName === 'string' ? body.fullName.trim() : '';
    const email = typeof body.email === 'string' ? body.email.trim().toLowerCase() : '';
    const password = typeof body.password === 'string' ? body.password : '';
    const role: AccountRole | null =
      body.role === 'patient' || body.role === 'doctor' ? body.role : null;
    const dni = typeof body.dni === 'string' ? body.dni.trim().slice(0, 32) : '';
    const phone = typeof body.phone === 'string' ? body.phone.trim().slice(0, 32) : '';
    const specialty = typeof body.specialty === 'string' ? body.specialty.trim().slice(0, 80) : '';
    const doctorAccessCode =
      typeof body.doctorAccessCode === 'string' ? body.doctorAccessCode.trim() : '';

    if (!role || fullName.length < 2 || fullName.length > 120 || !EMAIL_REGEX.test(email) || email.length > 160) {
      res.status(400).json({ code: 'INVALID_INPUT', error: 'Please provide a valid name, email, and account type.' });
      return;
    }

    if (password.length < 8 || password.length > 128) {
      res.status(400).json({ code: 'PASSWORD_TOO_SHORT', error: 'Password must be at least 8 characters.' });
      return;
    }

    const store = readAuthStore();
    if (store.users.some((u) => u.email === email)) {
      res.status(409).json({ code: 'EMAIL_EXISTS', error: 'An account with this email already exists.' });
      return;
    }

    if (role === 'doctor') {
      const envCode = getEnvDoctorCode();
      if (envCode) {
        if (!doctorAccessCode) {
          res.status(403).json({ code: 'DOCTOR_CODE_REQUIRED', error: 'Clinic doctor authorization code is required.' });
          return;
        }
        if (!verifyConstantTimeString(doctorAccessCode, envCode)) {
          res.status(403).json({ code: 'INVALID_DOCTOR_CODE', error: 'Invalid clinic doctor authorization code.' });
          return;
        }
      } else if (store.doctorAccessCodeHash) {
        if (!doctorAccessCode) {
          res.status(403).json({ code: 'DOCTOR_CODE_REQUIRED', error: 'Clinic doctor authorization code is required.' });
          return;
        }
        if (!verifySecret(doctorAccessCode, store.doctorAccessCodeHash)) {
          res.status(403).json({ code: 'INVALID_DOCTOR_CODE', error: 'Invalid clinic doctor authorization code.' });
          return;
        }
      } else {
        if (doctorAccessCode.length < 6 || doctorAccessCode.length > 64) {
          res.status(400).json({
            code: 'DOCTOR_CODE_CLAIM_REQUIRED',
            error: 'Please define a clinic authorization code (min 6 characters) to secure future doctor registrations.',
          });
          return;
        }
        store.doctorAccessCodeHash = hashSecret(doctorAccessCode);
      }
    }

    const userId = `usr-${crypto.randomUUID()}`;
    const newUser: StoredAuthUser = {
      id: userId,
      fullName,
      email,
      role,
      dni: dni || (role === 'patient' ? `ID-${userId.slice(-6).toUpperCase()}` : ''),
      phone,
      specialty: role === 'doctor' ? specialty || 'Odontología General' : undefined,
      patientId: role === 'patient' ? `pat-${userId.slice(4, 12)}` : undefined,
      passwordHash: hashSecret(password),
      createdAt: new Date().toISOString(),
    };

    store.users.push(newUser);
    writeAuthStore(store);

    if (newUser.role === 'patient') {
      const clinicStore = readClinicStore();
      const { changed } = ensurePatientForAuthUser(newUser, clinicStore);
      if (changed) {
        writeClinicStore(clinicStore);
      }
    }

    const token = signToken(newUser);
    res.status(201).json({
      token,
      user: toPublicUser(newUser),
    });
  });

  app.post('/api/auth/login', authRateLimit, (req: Request, res: Response) => {
    const body = (req.body && typeof req.body === 'object' ? req.body : {}) as Record<string, unknown>;
    const email = typeof body.email === 'string' ? body.email.trim().toLowerCase() : '';
    const password = typeof body.password === 'string' ? body.password : '';

    if (!EMAIL_REGEX.test(email) || !password || password.length > 128) {
      res.status(400).json({ code: 'INVALID_INPUT', error: 'Valid email and password are required.' });
      return;
    }

    const store = readAuthStore();
    const user = store.users.find((u) => u.email === email);
    if (!user || !verifySecret(password, user.passwordHash)) {
      res.status(401).json({ code: 'INVALID_CREDENTIALS', error: 'Invalid email or password.' });
      return;
    }

    const token = signToken(user);
    res.json({
      token,
      user: toPublicUser(user),
    });
  });

  app.get('/api/auth/me', (req: Request, res: Response) => {
    const user = authenticateRequest(req, res);
    if (!user) return;
    res.json({ user: toPublicUser(user) });
  });

  app.post('/api/auth/logout', (req: Request, res: Response) => {
    const token = extractBearerToken(req);
    const payload = token ? verifyToken(token) : null;
    if (payload) {
      revokedJtis.add(payload.jti);
    }
    res.json({ ok: true });
  });

  // =========================================================================
  // Clinic Data & Account-Linked Appointments (Server-Persisted across devices)
  // =========================================================================

  app.get('/api/clinic/portal', (req: Request, res: Response) => {
    const user = authenticateRequest(req, res);
    if (!user) return;

    const clinicStore = readClinicStore();
    if (user.role === 'patient') {
      const { patient, changed } = ensurePatientForAuthUser(user, clinicStore);
      if (changed) {
        writeClinicStore(clinicStore);
      }
      const myAppointments = clinicStore.appointments.filter((apt) =>
        isAppointmentOwnedByUser(apt, user)
      );
      res.json({ patient, appointments: myAppointments });
      return;
    }

    res.json({
      patient: clinicStore.patients[0] || null,
      appointments: clinicStore.appointments,
    });
  });

  app.post('/api/clinic/appointments', (req: Request, res: Response) => {
    const user = authenticateRequest(req, res);
    if (!user) return;

    const body = (req.body && typeof req.body === 'object' ? req.body : {}) as Record<string, unknown>;
    const serviceName = typeof body.serviceName === 'string' ? body.serviceName.trim().slice(0, 160) : '';
    const dentistId = typeof body.dentistId === 'string' ? body.dentistId.trim().slice(0, 60) : '';
    const dentistName = typeof body.dentistName === 'string' ? body.dentistName.trim().slice(0, 120) : '';
    const date = typeof body.date === 'string' ? body.date.trim() : '';
    const time = typeof body.time === 'string' ? body.time.trim() : '';
    const durationMinutes =
      typeof body.durationMinutes === 'number' && Number.isFinite(body.durationMinutes)
        ? Math.max(10, Math.min(240, Math.round(body.durationMinutes)))
        : 30;
    const reason = typeof body.reason === 'string' ? body.reason.trim().slice(0, 500) : serviceName;
    const channelRaw = typeof body.channel === 'string' ? body.channel : 'portal_en_linea';
    const channel = VALID_APT_CHANNELS.has(channelRaw) ? channelRaw : 'portal_en_linea';
    const inputDni = typeof body.dni === 'string' ? body.dni.trim().slice(0, 32) : '';
    const inputName = typeof body.patientName === 'string' ? body.patientName.trim().slice(0, 120) : '';
    const inputPhone = typeof body.patientPhone === 'string' ? body.patientPhone.trim().slice(0, 32) : '';
    const inputEmail = typeof body.patientEmail === 'string' ? body.patientEmail.trim().toLowerCase().slice(0, 160) : '';
    const preIntake = sanitizePreIntake(body.preIntake);

    if (!serviceName || !dentistId || !dentistName || !DATE_REGEX.test(date) || !TIME_REGEX.test(time)) {
      res.status(400).json({ code: 'INVALID_INPUT', error: 'Invalid appointment fields.' });
      return;
    }

    const clinicStore = readClinicStore();
    const authStore = readAuthStore();
    let targetPatient: Record<string, unknown>;
    let boundAccountUserId: string | undefined;

    if (user.role === 'patient') {
      const ensured = ensurePatientForAuthUser(user, clinicStore);
      targetPatient = ensured.patient;
      boundAccountUserId = user.id;
      if (inputName) targetPatient.fullName = inputName;
      if (inputPhone) targetPatient.phone = inputPhone;
      if (inputDni) targetPatient.dni = inputDni;
      targetPatient.flowStatus = 'en_sala_espera';
      targetPatient.currentRoom = 'Sala de Espera - Turno Web';
      targetPatient.assignedDentistId = dentistId;
      if (preIntake) {
        targetPatient.preIntake = preIntake;
      }
    } else {
      const reqPatientId = typeof body.patientId === 'string' ? body.patientId.trim() : '';
      const existingPat = clinicStore.patients.find(
        (p) =>
          (reqPatientId && p.id === reqPatientId) ||
          (inputEmail && String(p.email || '').toLowerCase() === inputEmail)
      );
      const matchedAuthUser = inputEmail
        ? authStore.users.find((u) => u.email.toLowerCase() === inputEmail)
        : undefined;
      boundAccountUserId = matchedAuthUser?.id;

      if (existingPat) {
        targetPatient = existingPat;
        if (boundAccountUserId && !targetPatient.accountUserId) {
          targetPatient.accountUserId = boundAccountUserId;
        }
        targetPatient.flowStatus = 'en_sala_espera';
        if (preIntake) {
          targetPatient.preIntake = preIntake;
        }
      } else {
        const createdId = reqPatientId || `pat-${crypto.randomUUID().slice(0, 8)}`;
        targetPatient = {
          id: createdId,
          accountUserId: boundAccountUserId,
          recordNumber: `EXP-2026-${String(clinicStore.patients.length + 50).padStart(3, '0')}`,
          fullName: inputName || 'Paciente',
          dni: inputDni || 'Pendiente',
          email: inputEmail,
          phone: inputPhone || 'Sin teléfono',
          birthDate: '1995-05-15',
          gender: 'Otro',
          address: 'Madrid, España',
          insuranceProvider: 'Particular',
          emergencyContact: {
            name: 'Contacto Familiar',
            phone: inputPhone || 'Sin teléfono',
            relation: 'Familiar',
          },
          flowStatus: 'en_sala_espera',
          currentRoom: 'Sala de Espera - Turno Web',
          assignedDentistId: dentistId,
          medicalBackground: {
            allergies: [],
            systemicDiseases: [],
            currentMedications: [],
            bleedingDisorders: false,
            pregnancy: false,
            hypertension: false,
            diabetes: false,
            smoker: false,
            bruxism: false,
          },
          preIntake,
          odontogram: createInitialOdontogramServer(),
          clinicalHistory: [],
          treatmentPlan: [],
          prescriptions: [],
          xrays: [],
          interconsultations: [],
          invoices: [],
          surveys: [],
        };
        clinicStore.patients.unshift(targetPatient);
      }
    }

    const reqId = typeof body.id === 'string' && body.id.trim().length <= 64 ? body.id.trim() : '';
    const appointmentId = reqId || `apt-${crypto.randomUUID().slice(0, 8)}`;
    const newAppointment: Record<string, unknown> = {
      id: appointmentId,
      accountUserId: boundAccountUserId,
      patientId: targetPatient.id,
      patientName: String(targetPatient.fullName || inputName || user.fullName),
      patientPhone: String(targetPatient.phone || inputPhone || user.phone || ''),
      patientEmail:
        user.role === 'patient'
          ? user.email
          : String(targetPatient.email || inputEmail || ''),
      dentistId,
      dentistName,
      serviceName,
      date,
      time,
      durationMinutes,
      channel,
      status: 'confirmada',
      reason: reason || serviceName,
      preIntakeCompleted: Boolean(preIntake),
    };

    clinicStore.appointments.unshift(newAppointment);
    writeClinicStore(clinicStore);

    res.status(201).json({
      appointment: newAppointment,
      patient: targetPatient,
    });
  });

  app.put('/api/clinic/my-preintake', (req: Request, res: Response) => {
    const user = authenticateRequest(req, res);
    if (!user) return;
    const preIntake = sanitizePreIntake(req.body);
    if (!preIntake) {
      res.status(400).json({ code: 'INVALID_INPUT', error: 'Invalid pre-intake payload.' });
      return;
    }

    const clinicStore = readClinicStore();
    const { patient } = ensurePatientForAuthUser(user, clinicStore);
    patient.preIntake = preIntake;
    writeClinicStore(clinicStore);
    res.json({ patient });
  });

  app.post('/api/clinic/my-survey', (req: Request, res: Response) => {
    const user = authenticateRequest(req, res);
    if (!user) return;

    const body = (req.body && typeof req.body === 'object' ? req.body : {}) as Record<string, unknown>;
    const clampRating = (v: unknown, min: number, max: number) =>
      typeof v === 'number' && Number.isFinite(v) ? Math.max(min, Math.min(max, Math.round(v))) : min;
    const punctuality =
      body.punctuality === 'Excelente' ||
      body.punctuality === 'Aceptable' ||
      body.punctuality === 'Con demora'
        ? body.punctuality
        : 'Excelente';

    const survey = {
      id: typeof body.id === 'string' && body.id.trim() ? body.id.trim().slice(0, 64) : `srv-${Date.now()}`,
      date:
        typeof body.date === 'string' && DATE_REGEX.test(body.date.trim())
          ? body.date.trim()
          : new Date().toISOString().slice(0, 10),
      ratingOverall: clampRating(body.ratingOverall, 1, 5),
      ratingDentist: clampRating(body.ratingDentist, 1, 5),
      ratingFacilities: clampRating(body.ratingFacilities, 1, 5),
      punctuality,
      comments: typeof body.comments === 'string' ? body.comments.trim().slice(0, 1000) : '',
      npsScore: clampRating(body.npsScore, 0, 10),
    };

    const clinicStore = readClinicStore();
    const { patient } = ensurePatientForAuthUser(user, clinicStore);
    const existingSurveys = Array.isArray(patient.surveys) ? patient.surveys : [];
    patient.surveys = [survey, ...existingSurveys];
    writeClinicStore(clinicStore);

    res.status(201).json({ patient });
  });

  app.post('/api/clinic/appointments/:id/reminder', (req: Request, res: Response) => {
    const user = authenticateRequest(req, res);
    if (!user) return;

    const aptId = String(req.params.id || '').trim();
    const body = (req.body && typeof req.body === 'object' ? req.body : {}) as Record<string, unknown>;
    const sentAt = typeof body.sentAt === 'string' ? body.sentAt.trim().slice(0, 40) : new Date().toISOString();
    const message = typeof body.message === 'string' ? body.message.trim().slice(0, 300) : '';
    if (!aptId || !message) {
      res.status(400).json({ code: 'INVALID_INPUT', error: 'Appointment ID and message required.' });
      return;
    }

    const clinicStore = readClinicStore();
    const apt = clinicStore.appointments.find((a) => a.id === aptId);
    if (!apt) {
      res.status(404).json({ code: 'NOT_FOUND', error: 'Appointment not found.' });
      return;
    }
    if (user.role !== 'doctor' && !isAppointmentOwnedByUser(apt, user)) {
      res.status(403).json({ code: 'FORBIDDEN', error: 'Not authorized for this appointment.' });
      return;
    }

    apt.reminderSentAt = sentAt;
    apt.reminderMessage = message;
    writeClinicStore(clinicStore);
    res.json({ appointment: apt });
  });

  app.get('/api/clinic/dashboard', (req: Request, res: Response) => {
    const doctor = requireDoctor(req, res);
    if (!doctor) return;

    const clinicStore = readClinicStore();
    res.json({
      demoSeeded: clinicStore.demoSeeded,
      patients: clinicStore.patients,
      appointments: clinicStore.appointments,
    });
  });

  app.post('/api/clinic/seed', (req: Request, res: Response) => {
    const doctor = requireDoctor(req, res);
    if (!doctor) return;

    const body = (req.body && typeof req.body === 'object' ? req.body : {}) as Record<string, unknown>;
    const seedPatients = Array.isArray(body.patients)
      ? (body.patients as Record<string, unknown>[])
      : [];
    const seedAppointments = Array.isArray(body.appointments)
      ? (body.appointments as Record<string, unknown>[])
      : [];

    const clinicStore = readClinicStore();
    if (!clinicStore.demoSeeded) {
      const existingPatIds = new Set(clinicStore.patients.map((p) => String(p.id || '')));
      for (const sp of seedPatients) {
        if (sp && typeof sp === 'object' && typeof sp.id === 'string' && !existingPatIds.has(sp.id)) {
          clinicStore.patients.push(sp);
          existingPatIds.add(sp.id);
        }
      }
      const existingAptIds = new Set(clinicStore.appointments.map((a) => String(a.id || '')));
      for (const sa of seedAppointments) {
        if (sa && typeof sa === 'object' && typeof sa.id === 'string' && !existingAptIds.has(sa.id)) {
          clinicStore.appointments.push(sa);
          existingAptIds.add(sa.id);
        }
      }
      const authStore = readAuthStore();
      linkRecordsToMatchingAccounts(clinicStore.patients, clinicStore.appointments, authStore.users);
      clinicStore.demoSeeded = true;
      writeClinicStore(clinicStore);
    }

    res.json({
      demoSeeded: clinicStore.demoSeeded,
      patients: clinicStore.patients,
      appointments: clinicStore.appointments,
    });
  });

  app.post('/api/clinic/patients', (req: Request, res: Response) => {
    const doctor = requireDoctor(req, res);
    if (!doctor) return;

    const body = (req.body && typeof req.body === 'object' ? req.body : {}) as Record<string, unknown>;
    if (typeof body.id !== 'string' || typeof body.fullName !== 'string') {
      res.status(400).json({ code: 'INVALID_INPUT', error: 'Invalid patient payload.' });
      return;
    }

    const clinicStore = readClinicStore();
    const authStore = readAuthStore();
    const email = typeof body.email === 'string' ? body.email.trim().toLowerCase() : '';
    const matchedAuth = email ? authStore.users.find((u) => u.email.toLowerCase() === email) : undefined;
    const nextPat: Record<string, unknown> = {
      ...body,
      accountUserId: matchedAuth?.id || body.accountUserId,
    };

    const existingIdx = clinicStore.patients.findIndex((p) => p.id === nextPat.id);
    if (existingIdx >= 0) {
      clinicStore.patients[existingIdx] = nextPat;
    } else {
      clinicStore.patients.unshift(nextPat);
    }
    writeClinicStore(clinicStore);
    res.status(201).json({ patient: nextPat });
  });

  app.put('/api/clinic/patients/:id', (req: Request, res: Response) => {
    const doctor = requireDoctor(req, res);
    if (!doctor) return;

    const patientId = String(req.params.id || '').trim();
    const body = (req.body && typeof req.body === 'object' ? req.body : {}) as Record<string, unknown>;
    if (!patientId || typeof body.fullName !== 'string') {
      res.status(400).json({ code: 'INVALID_INPUT', error: 'Invalid patient payload.' });
      return;
    }

    const clinicStore = readClinicStore();
    const idx = clinicStore.patients.findIndex((p) => p.id === patientId);
    const prevAccountUserId = idx >= 0 ? clinicStore.patients[idx].accountUserId : undefined;
    const updatedPat: Record<string, unknown> = {
      ...body,
      id: patientId,
      accountUserId: prevAccountUserId || body.accountUserId,
    };

    if (idx >= 0) {
      clinicStore.patients[idx] = updatedPat;
    } else {
      clinicStore.patients.unshift(updatedPat);
    }
    writeClinicStore(clinicStore);
    res.json({ patient: updatedPat });
  });

  app.delete('/api/clinic/patients/:id', (req: Request, res: Response) => {
    const doctor = requireDoctor(req, res);
    if (!doctor) return;

    const patientId = String(req.params.id || '').trim();
    const clinicStore = readClinicStore();
    clinicStore.patients = clinicStore.patients.filter((p) => p.id !== patientId);
    writeClinicStore(clinicStore);
    res.json({ ok: true });
  });

  app.patch('/api/clinic/appointments/:id/status', (req: Request, res: Response) => {
    const doctor = requireDoctor(req, res);
    if (!doctor) return;

    const aptId = String(req.params.id || '').trim();
    const body = (req.body && typeof req.body === 'object' ? req.body : {}) as Record<string, unknown>;
    const status = typeof body.status === 'string' ? body.status : '';
    if (!aptId || !VALID_APT_STATUSES.has(status)) {
      res.status(400).json({ code: 'INVALID_INPUT', error: 'Invalid appointment status.' });
      return;
    }

    const clinicStore = readClinicStore();
    const apt = clinicStore.appointments.find((a) => a.id === aptId);
    if (!apt) {
      res.status(404).json({ code: 'NOT_FOUND', error: 'Appointment not found.' });
      return;
    }
    apt.status = status;
    writeClinicStore(clinicStore);
    res.json({ appointment: apt });
  });

  app.delete('/api/clinic/appointments/:id', (req: Request, res: Response) => {
    const doctor = requireDoctor(req, res);
    if (!doctor) return;

    const aptId = String(req.params.id || '').trim();
    const clinicStore = readClinicStore();
    clinicStore.appointments = clinicStore.appointments.filter((a) => a.id !== aptId);
    writeClinicStore(clinicStore);
    res.json({ ok: true });
  });

  app.post('/api/clinic/import', (req: Request, res: Response) => {
    const doctor = requireDoctor(req, res);
    if (!doctor) return;

    const body = (req.body && typeof req.body === 'object' ? req.body : {}) as Record<string, unknown>;
    if (!Array.isArray(body.patients) || !Array.isArray(body.appointments)) {
      res.status(400).json({ code: 'INVALID_INPUT', error: 'Patients and appointments arrays required.' });
      return;
    }

    const clinicStore: ClinicStoreData = {
      demoSeeded: true,
      patients: body.patients as Record<string, unknown>[],
      appointments: body.appointments as Record<string, unknown>[],
    };
    const authStore = readAuthStore();
    linkRecordsToMatchingAccounts(clinicStore.patients, clinicStore.appointments, authStore.users);
    writeClinicStore(clinicStore);

    res.json({
      patients: clinicStore.patients,
      appointments: clinicStore.appointments,
    });
  });

  if (!IS_PRODUCTION) {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    const distDir = path.resolve(process.cwd(), 'dist');
    app.use(express.static(distDir));
    app.get('*', (_req: Request, res: Response) => {
      res.sendFile(path.join(distDir, 'index.html'));
    });
  }

  app.listen(PORT, '0.0.0.0', () => {
    console.log(`DentisFlow server listening on http://0.0.0.0:${PORT}`);
  });
}

startServer().catch((err) => {
  console.error('Failed to start DentisFlow server:', err);
  process.exit(1);
});
