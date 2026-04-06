import { eq, desc } from "drizzle-orm";
import { posts, sessions, type InsertPost, type Post, type Session, type InsertSession } from "../drizzle/schema";
import { getDb } from "./db";
import { nanoid } from "nanoid";

export async function createPost(data: InsertPost): Promise<Post> {
  const db = await getDb();
  if (!db) throw new Error("Database not available");

  const result = await db.insert(posts).values(data);
  const insertedId = (result as any).insertId || (result as any)[0]?.insertId;

  const post = await db.select().from(posts).where(eq(posts.id, insertedId as number)).limit(1);
  if (!post.length) throw new Error("Failed to create post");

  return post[0];
}

export async function updatePost(id: number, data: Partial<InsertPost>): Promise<Post> {
  const db = await getDb();
  if (!db) throw new Error("Database not available");

  await db.update(posts).set(data).where(eq(posts.id, id));

  const post = await db.select().from(posts).where(eq(posts.id, id)).limit(1);
  if (!post.length) throw new Error("Post not found");

  return post[0];
}

export async function getPostsBySession(sessionId: string): Promise<Post[]> {
  const db = await getDb();
  if (!db) throw new Error("Database not available");

  return db.select().from(posts).where(eq(posts.sessionId, sessionId));
}

export async function getPostsByUser(userId: number, limitCount: number = 50): Promise<Post[]> {
  const db = await getDb();
  if (!db) throw new Error("Database not available");

  return db
    .select()
    .from(posts)
    .where(eq(posts.userId, userId))
    .orderBy(desc(posts.createdAt))
    .limit(limitCount);
}

export async function createSession(userId: number, data: Omit<InsertSession, "id" | "userId">): Promise<Session> {
  const db = await getDb();
  if (!db) throw new Error("Database not available");

  const sessionId = nanoid();
  const sessionData: InsertSession = {
    id: sessionId,
    userId,
    ...data,
  };

  await db.insert(sessions).values(sessionData);

  const session = await db.select().from(sessions).where(eq(sessions.id, sessionId)).limit(1);
  if (!session.length) throw new Error("Failed to create session");

  return session[0];
}

export async function getSession(sessionId: string): Promise<Session | undefined> {
  const db = await getDb();
  if (!db) throw new Error("Database not available");

  const result = await db.select().from(sessions).where(eq(sessions.id, sessionId)).limit(1);
  return result.length > 0 ? result[0] : undefined;
}

export async function getUserSessions(userId: number, limitCount: number = 10): Promise<Session[]> {
  const db = await getDb();
  if (!db) throw new Error("Database not available");

  return db
    .select()
    .from(sessions)
    .where(eq(sessions.userId, userId))
    .orderBy(desc(sessions.createdAt))
    .limit(limitCount);
}

export async function updateSession(sessionId: string, data: Partial<Omit<InsertSession, "id" | "userId">>): Promise<Session> {
  const db = await getDb();
  if (!db) throw new Error("Database not available");

  await db.update(sessions).set(data).where(eq(sessions.id, sessionId));

  const session = await db.select().from(sessions).where(eq(sessions.id, sessionId)).limit(1);
  if (!session.length) throw new Error("Session not found");

  return session[0];
}

export async function deleteSession(sessionId: string): Promise<void> {
  const db = await getDb();
  if (!db) throw new Error("Database not available");

  // Delete all posts in the session first
  await db.delete(posts).where(eq(posts.sessionId, sessionId));
  // Then delete the session
  await db.delete(sessions).where(eq(sessions.id, sessionId));
}
