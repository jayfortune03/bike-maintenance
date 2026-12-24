import { afterEach, describe, expect, it, vi } from 'vitest';
import { AccountApi } from '@/src/auth/account-api';
import type { AuthPayload } from '@/src/auth/contracts';
import { AuthSession } from '@/src/auth/session';
import { KySessionTransport } from '@/src/auth/transport';

const payload: AuthPayload = {
  accessToken: 'access-token',
  tokenType: 'Bearer',
  expiresIn: 900,
  refreshToken: 'a'.repeat(43),
  refreshExpiresAt: '2030-02-01T00:00:00.000Z',
  sessionExpiresAt: '2030-04-01T00:00:00.000Z',
  user: {
    id: '11111111-1111-4111-8111-111111111111',
    email: 'rider@example.com',
    createdAt: '2030-01-01T00:00:00.000Z',
  },
};

afterEach(() => vi.unstubAllGlobals());

describe('account API transport', () => {
  it('uses the backend paths, bearer header, and exact account payloads', async () => {
    const requests: { readonly method: string; readonly path: string; readonly authorization: string | null; readonly body?: unknown }[] = [];
    const fetchMock = vi.fn(async (request: Request) => {
      const path = new URL(request.url).pathname;
      const contentType = request.headers.get('content-type');
      requests.push({
        method: request.method,
        path,
        authorization: request.headers.get('Authorization'),
        ...(contentType?.includes('application/json') ? { body: await request.clone().json() } : {}),
        ...(contentType?.startsWith('image/') ? { body: `${contentType}:${await request.clone().text()}` } : {}),
      });
      const photo = {
        id: 'ffffffff-ffff-4fff-8fff-ffffffffffff',
        createdAt: '2030-01-03T00:00:00.000Z',
        uploaderEmail: 'rider@example.com',
        path: 'photos/ffffffff-ffff-4fff-8fff-ffffffffffff/content?expires=1893456000&signature=abc_DEF-1',
      };
      if (path.endsWith('/rides')) {
        return Response.json({ motorcycleId: 'cccccccc-cccc-4ccc-8ccc-cccccccccccc', odometerKm: 479 }, { status: 201 });
      }
      if (request.method === 'GET' && path.endsWith('/photos')) return Response.json([photo]);
      if (request.method === 'POST' && path.endsWith('/photos')) return Response.json(photo, { status: 201 });
      if (request.method === 'DELETE' && path.endsWith(`/photos/${photo.id}`)) return new Response(null, { status: 204 });
      if (path.endsWith('/auth/login')) return Response.json(payload);
      if (path.endsWith('/motorcycles/import')) {
        return Response.json({ id: 'aaaaaaaa-aaaa-4aaa-8aaa-aaaaaaaaaaaa' }, { status: 201 });
      }
      if (request.method === 'GET' && path.endsWith('/motorcycles')) return Response.json([]);
      if (request.method === 'GET' && path.endsWith('/invitations')) return Response.json([]);
      if (request.method === 'GET' && path.endsWith('/reports')) return Response.json([]);
      if (path.endsWith('/invitations/bbbbbbbb-bbbb-4bbb-8bbb-bbbbbbbbbbbb/accept')) {
        return Response.json({ motorcycleId: 'cccccccc-cccc-4ccc-8ccc-cccccccccccc' }, { status: 201 });
      }
      if (path.endsWith('/motorcycles/cccccccc-cccc-4ccc-8ccc-cccccccccccc/invitations')) {
        return Response.json({ id: 'dddddddd-dddd-4ddd-8ddd-dddddddddddd' }, { status: 201 });
      }
      if (path.endsWith('/motorcycles/cccccccc-cccc-4ccc-8ccc-cccccccccccc/reports')) {
        return Response.json({
          id: 'eeeeeeee-eeee-4eee-8eee-eeeeeeeeeeee',
          createdAt: '2030-01-02T00:00:00.000Z',
          authorEmail: 'rider@example.com',
          odometerKm: 456,
          fuelBars: 4,
          note: 'Rantai bersih',
        }, { status: 201 });
      }
      if (path.endsWith('/push-devices')) {
        return Response.json({ token: 'ExponentPushToken[expo-token]' }, { status: 201 });
      }
      return new Response(undefined, { status: 404 });
    });
    vi.stubGlobal('fetch', fetchMock);
    const storage = {
      get: async () => null,
      set: async (_token: string) => undefined,
      clear: async () => undefined,
    };
    const session = new AuthSession(new KySessionTransport('http://127.0.0.1:5051/api/v1'), storage);
    const api = new AccountApi(session);

    await session.login({ email: ' Rider@Example.com ', password: 'password-1234' });
    await api.importMotorcycle({ importKey: 'local-a', name: 'Motor A', odometerKm: 123 });
    await api.listMotorcycles();
    await api.listInvitations();
    const acceptedMotorcycleId = await api.acceptInvitation('bbbbbbbb-bbbb-4bbb-8bbb-bbbbbbbbbbbb');
    const invitationId = await api.inviteMotorcycle('cccccccc-cccc-4ccc-8ccc-cccccccccccc', ' Member@Example.com ');
    await api.listReports('cccccccc-cccc-4ccc-8ccc-cccccccccccc');
    const report = await api.createReport('cccccccc-cccc-4ccc-8ccc-cccccccccccc', { odometerKm: 456, fuelBars: 4, note: 'Rantai bersih' });
    const pushToken = await api.registerPushDevice('ExponentPushToken[expo-token]');
    const odometerKm = await api.recordRide('cccccccc-cccc-4ccc-8ccc-cccccccccccc', { distanceKm: 23, startedAt: '2030-01-03T00:00:00.000Z', endedAt: '2030-01-03T00:40:00.000Z' });
    const photos = await api.listPhotos('cccccccc-cccc-4ccc-8ccc-cccccccccccc');
    const uploaded = await api.uploadPhoto('cccccccc-cccc-4ccc-8ccc-cccccccccccc', new Blob(['jpeg-bytes']), 'image/jpeg');
    await api.deletePhoto('cccccccc-cccc-4ccc-8ccc-cccccccccccc', uploaded.id);

    expect(acceptedMotorcycleId).toBe('cccccccc-cccc-4ccc-8ccc-cccccccccccc');
    expect(invitationId).toBe('dddddddd-dddd-4ddd-8ddd-dddddddddddd');
    expect(report.id).toBe('eeeeeeee-eeee-4eee-8eee-eeeeeeeeeeee');
    expect(pushToken).toBe('ExponentPushToken[expo-token]');
    expect(odometerKm).toBe(479);
    expect(photos.map((photo) => photo.path)).toEqual([uploaded.path]);

    expect(requests).toEqual([
      {
        method: 'POST',
        path: '/api/v1/auth/login',
        authorization: null,
        body: { email: 'rider@example.com', password: 'password-1234' },
      },
      {
        method: 'POST',
        path: '/api/v1/motorcycles/import',
        authorization: 'Bearer access-token',
        body: { importKey: 'local-a', name: 'Motor A', odometerKm: 123 },
      },
      { method: 'GET', path: '/api/v1/motorcycles', authorization: 'Bearer access-token' },
      { method: 'GET', path: '/api/v1/invitations', authorization: 'Bearer access-token' },
      { method: 'POST', path: '/api/v1/invitations/bbbbbbbb-bbbb-4bbb-8bbb-bbbbbbbbbbbb/accept', authorization: 'Bearer access-token' },
      {
        method: 'POST',
        path: '/api/v1/motorcycles/cccccccc-cccc-4ccc-8ccc-cccccccccccc/invitations',
        authorization: 'Bearer access-token',
        body: { email: 'member@example.com' },
      },
      { method: 'GET', path: '/api/v1/motorcycles/cccccccc-cccc-4ccc-8ccc-cccccccccccc/reports', authorization: 'Bearer access-token' },
      {
        method: 'POST',
        path: '/api/v1/motorcycles/cccccccc-cccc-4ccc-8ccc-cccccccccccc/reports',
        authorization: 'Bearer access-token',
        body: { odometerKm: 456, fuelBars: 4, note: 'Rantai bersih' },
      },
      { method: 'POST', path: '/api/v1/push-devices', authorization: 'Bearer access-token', body: { token: 'ExponentPushToken[expo-token]' } },
      {
        method: 'POST',
        path: '/api/v1/motorcycles/cccccccc-cccc-4ccc-8ccc-cccccccccccc/rides',
        authorization: 'Bearer access-token',
        body: { distanceKm: 23, startedAt: '2030-01-03T00:00:00.000Z', endedAt: '2030-01-03T00:40:00.000Z' },
      },
      { method: 'GET', path: '/api/v1/motorcycles/cccccccc-cccc-4ccc-8ccc-cccccccccccc/photos', authorization: 'Bearer access-token' },
      { method: 'POST', path: '/api/v1/motorcycles/cccccccc-cccc-4ccc-8ccc-cccccccccccc/photos', authorization: 'Bearer access-token', body: 'image/jpeg:jpeg-bytes' },
      { method: 'DELETE', path: '/api/v1/motorcycles/cccccccc-cccc-4ccc-8ccc-cccccccccccc/photos/ffffffff-ffff-4fff-8fff-ffffffffffff', authorization: 'Bearer access-token' },
    ]);
  });
});
