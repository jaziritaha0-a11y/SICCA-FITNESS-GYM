export type AdminRole = 'admin' | 'coach';

export interface AdminSession {
  role: AdminRole;
  username: string;
  name: string;
  coachId?: string;
  loggedAt: string;
}

export const ADMIN_SESSION_COOKIE = 'sicca_admin_session';
export const ADMIN_SESSION_MAX_AGE = 60 * 60 * 12;

export const DEMO_ACCOUNTS: Record<
  string,
  {password: string; session: AdminSession}
> = {
  admin: {
    password: 'admin',
    session: {
      role: 'admin',
      username: 'admin',
      name: 'SICCA Admin',
      loggedAt: ''
    }
  },
  coach: {
    password: 'coach',
    session: {
      role: 'coach',
      username: 'coach',
      name: 'Yassine Ben Salah',
      coachId: 'coach-001',
      loggedAt: ''
    }
  }
};

export function parseAdminSession(value: string | undefined | null): AdminSession | null {
  if (!value) return null;
  try {
    const parsed = JSON.parse(decodeURIComponent(value)) as Partial<AdminSession>;
    if (parsed.role !== 'admin' && parsed.role !== 'coach') return null;
    if (!parsed.username || !parsed.name) return null;
    return {
      role: parsed.role,
      username: parsed.username,
      name: parsed.name,
      coachId: parsed.coachId,
      loggedAt: parsed.loggedAt ?? new Date().toISOString()
    };
  } catch {
    return null;
  }
}

export function authenticate(
  username: string,
  password: string
): AdminSession | null {
  const account = DEMO_ACCOUNTS[username.trim().toLowerCase()];
  if (!account || account.password !== password) return null;
  return {...account.session, loggedAt: new Date().toISOString()};
}

export function writeAdminSession(session: AdminSession) {
  document.cookie = `${ADMIN_SESSION_COOKIE}=${encodeURIComponent(
    JSON.stringify(session)
  )}; path=/; max-age=${ADMIN_SESSION_MAX_AGE}; SameSite=Lax`;
}

export function clearAdminSession() {
  document.cookie = `${ADMIN_SESSION_COOKIE}=; path=/; max-age=0; SameSite=Lax`;
}
