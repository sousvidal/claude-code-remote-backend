import { Link } from "react-router";
import { Button } from "~/components/ui/button";

export function meta() {
  return [
    { title: "CloudCodeRemote" },
    { name: "description", content: "Welcome to CloudCodeRemote" },
  ];
}

export default function Home() {
  return (
    <div className="flex min-h-screen flex-col items-center justify-center gap-8 p-4">
      <div className="text-center">
        <h1 className="text-4xl font-bold tracking-tight">CloudCodeRemote</h1>
        <p className="mt-2 text-muted-foreground">
          Secure development environment with two-factor authentication.
        </p>
      </div>
      <div className="flex gap-4">
        <Button asChild>
          <Link to="/login">Sign in</Link>
        </Button>
        <Button variant="outline" asChild>
          <Link to="/register">Create account</Link>
        </Button>
      </div>
    </div>
  );
}
