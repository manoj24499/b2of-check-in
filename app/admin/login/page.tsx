import { APP_NAME } from "@/lib/config";
import LoginForm from "./LoginForm";

export const metadata = { title: "Staff sign in" };
export const dynamic = "force-dynamic";

export default function LoginPage() {
  return (
    <main className="a-login">
      <LoginForm appName={APP_NAME} />
    </main>
  );
}
