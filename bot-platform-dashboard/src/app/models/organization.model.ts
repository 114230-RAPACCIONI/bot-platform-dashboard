export enum OrganizationRole {
  OWNER = 'OWNER',
  ADMIN = 'ADMIN',
  MEMBER = 'MEMBER',
  VIEWER = 'VIEWER'
}

export interface Organization {
  id: number;
  name: string;
  slug: string;
  ownerId: number;
  createdAt: string;
}

export interface OrganizationMember {
  id: number;
  organizationId: number;
  userId: number;
  userEmail?: string;
  userName?: string;
  role: OrganizationRole;
  joinedAt: string;
}

export interface CreateOrganizationRequest {
  name: string;
  slug?: string;
}

export interface AddMemberRequest {
  emailOrUserId: string;
  role: OrganizationRole;
}
