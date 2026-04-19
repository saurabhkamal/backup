import { redirect } from "next/navigation";

export default function RootPage() {
  // Authenticated users will be redirected from /users layout guard.
  // Unauthenticated users hit /login via the admin layout guard.
  redirect("/users");
}
