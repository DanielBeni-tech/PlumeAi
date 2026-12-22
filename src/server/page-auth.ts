import { redirect } from "next/navigation";
import { getSessionUser, type SessionUser } from "./auth";

/** Pour les pages protégées : renvoie l'utilisateur connecté ou redirige vers la connexion. */
export async function requirePageUser(): Promise<SessionUser> {
  const user = await getSessionUser();
  if (!user) redirect("/connexion");
  return user;
}
