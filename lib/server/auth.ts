import { getBearerToken, getServiceClient, getUserClient } from '@/lib/server/clients';

export interface AuthedUser {
  id: string;
  email: string | null;
}

export async function getAuthedUser(req: Request): Promise<AuthedUser | null> {
  const token = getBearerToken(req);
  if (!token) return null;
  const { data, error } = await getUserClient(token).auth.getUser(token);
  if (error || !data.user) return null;
  return { id: data.user.id, email: data.user.email ?? null };
}

export async function isAdminUser(userId: string): Promise<boolean> {
  const { data } = await getServiceClient().from('profiles').select('role').eq('id', userId).maybeSingle();
  return data?.role === 'admin';
}
