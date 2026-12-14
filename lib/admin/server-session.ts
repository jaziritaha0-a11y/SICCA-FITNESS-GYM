import {cookies} from 'next/headers';
import {ADMIN_SESSION_COOKIE, parseAdminSession} from './session';

export async function getAdminSession() {
  const store = await cookies();
  return parseAdminSession(store.get(ADMIN_SESSION_COOKIE)?.value);
}
