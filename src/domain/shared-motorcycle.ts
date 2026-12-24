import type { RemoteMotorcycle, RemoteMotorcycleRole } from '@/src/auth/contracts';

export function currentMembershipRole(motorcycle: RemoteMotorcycle): RemoteMotorcycleRole | undefined {
  return motorcycle.members[0]?.role;
}

export function membershipRoleLabel(motorcycle: RemoteMotorcycle): string {
  const role = currentMembershipRole(motorcycle);
  switch (role) {
    case 'OWNER': return 'Pemilik';
    case 'EDITOR': return 'Editor';
    case 'VIEWER': return 'Pembaca';
    case undefined: return 'Anggota';
    default: {
      const unreachable: never = role;
      return unreachable;
    }
  }
}
