import type { Request, Response } from "express";
import { credentialsSchema } from "../schemas/auth.js";
import { authenticateUser, getUserProfile, registerUser } from "../services/authService.js";

export async function register(req: Request, res: Response) {
  const parsed = credentialsSchema.safeParse(req.body);
  if (!parsed.success) return res.status(400).json({ errors: parsed.error.flatten() });
  const result = await registerUser(parsed.data.email, parsed.data.password);
  if (!result) return res.status(409).json({ error: "Email already registered" });
  return res.status(201).json({ token: result.token, user: { id: result.user.id, email: result.user.email, role: result.user.role } });
}

export async function login(req: Request, res: Response) {
  const parsed = credentialsSchema.safeParse(req.body);
  if (!parsed.success) return res.status(400).json({ error: "Invalid email or password" });
  const result = await authenticateUser(parsed.data.email, parsed.data.password);
  if (!result) return res.status(401).json({ error: "Invalid email or password" });
  return res.json({ token: result.token, user: { id: result.user.id, email: result.user.email, role: result.user.role } });
}

export async function me(req: Request, res: Response) {
  const user = await getUserProfile(req.user!.sub);
  if (!user) return res.status(404).json({ error: "User not found" });
  return res.json(user);
}

