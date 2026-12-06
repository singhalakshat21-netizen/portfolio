import AuthForm from "../components/AuthForm";

export const metadata = { title: "Sign in · Admin" };

export default function LoginPage() {
  return <AuthForm mode="signin" />;
}
