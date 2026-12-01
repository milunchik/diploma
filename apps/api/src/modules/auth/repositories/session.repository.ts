export class SessionEntity {
  constructor(
    public readonly id: number,
    public readonly userId: number,
    public readonly refreshTokenHash: string,
    public readonly familyId: string,
    public readonly expiresAt: Date,
    public readonly revokedAt: Date | null,
    public readonly reuseDetectedAt: Date | null,
    public readonly lastUsedAt: Date | null,
    public readonly deviceId: string | null,
    public readonly createdAt: Date,
    public readonly updatedAt: Date,
  ) {}
}

export interface CreateSessionData {
  userId: number;
  refreshToken: string;
  refreshTokenExpiresAt: Date;
  familyId: string;
  deviceId?: string;
}

export interface UpdateSessionData {
  refreshTokenHash?: string;
  revokedAt?: Date;
  lastUsedAt?: Date;
  reuseDetectedAt?: Date;
}

export abstract class SessionRepository {
  abstract findById(id: number): Promise<SessionEntity | null>;
  abstract findByRefreshToken(token: string): Promise<SessionEntity | null>;
  abstract create(data: CreateSessionData): Promise<SessionEntity>;
  abstract update(id: number, data: UpdateSessionData): Promise<SessionEntity>;
  abstract deleteById(id: number): Promise<void>;
  abstract deleteAllByUserId(userId: number): Promise<void>;
  abstract deleteExpired(): Promise<void>;
  abstract rotate(id: number, familyId: string, data: CreateSessionData): Promise<boolean>;
  abstract revokeFamily(familyId: string, reuseDetectedAt?: Date): Promise<void>;
}
