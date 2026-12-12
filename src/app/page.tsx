import { redirect } from "next/navigation";
import { getSessionUser } from "@/lib/auth";
import SplashClient from "./SplashClient";

export default async function HomePage() {
  const user = await getSessionUser();
  if (user) {
    redirect(user.roleDef.defaultRoute);
  }
  return <SplashClient />;
}
