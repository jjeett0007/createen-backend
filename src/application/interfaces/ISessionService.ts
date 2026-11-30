export interface ISessionService {
  registerSession(userId: string, sessionId: string, ttlSeconds: number): Promise<void>;
  isSessionActive(userId: string, sessionId: string): Promise<boolean>;
  revokeSession(userId: string, sessionId: string): Promise<void>;
  revokeAllUserSessions(userId: string): Promise<void>;
  listUserSessions(userId: string): Promise<string[]>;
}
