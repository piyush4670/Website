import { getDb, newId } from "../db";
import type { Role, User, UserWithPassword } from "@/types";

/* eslint-disable @typescript-eslint/no-explicit-any */

function rowToUser(row: any): UserWithPassword {
  return {
    id: row.id,
    email: row.email,
    name: row.name,
    role: row.role as Role,
    passwordHash: row.password_hash,
    createdAt: row.created_at,
  };
}

export function toPublicUser(user: UserWithPassword): User {
  const { passwordHash: _hash, ...rest } = user;
  void _hash;
  return rest;
}

export function findUserByEmail(email: string): UserWithPassword | null {
  const row = getDb()
    .prepare("SELECT * FROM users WHERE email = ?")
    .get(email.toLowerCase());
  return row ? rowToUser(row) : null;
}

export function findUserById(id: string): UserWithPassword | null {
  const row = getDb().prepare("SELECT * FROM users WHERE id = ?").get(id);
  return row ? rowToUser(row) : null;
}

export function createUser(input: {
  email: string;
  name: string;
  passwordHash: string;
  role?: Role;
}): User {
  const id = newId();
  getDb()
    .prepare(
      "INSERT INTO users (id, email, password_hash, name, role) VALUES (?, ?, ?, ?, ?)",
    )
    .run(
      id,
      input.email.toLowerCase(),
      input.passwordHash,
      input.name,
      input.role ?? "USER",
    );
  return toPublicUser(findUserById(id)!);
}

export function listUsers(): User[] {
  const rows = getDb()
    .prepare("SELECT * FROM users ORDER BY created_at DESC")
    .all();
  return rows.map((r: any) => toPublicUser(rowToUser(r)));
}

export function countUsers(): number {
  const row = getDb().prepare("SELECT COUNT(*) AS n FROM users").get() as any;
  return Number(row.n);
}
