import { useState } from "react";
import { useNavigate } from "react-router";
import QRCode from "react-qr-code";
import { authClient } from "~/lib/auth-client";
import { requireSession } from "~/lib/session.server";
import { Button } from "~/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "~/components/ui/card";
import { Input } from "~/components/ui/input";
import { Label } from "~/components/ui/label";
import type { Route } from "./+types/2fa.setup";

export async function loader({ request }: Route.LoaderArgs) {
  const session = await requireSession(request);
  if (session.user.twoFactorEnabled) {
    throw new Response(null, {
      status: 302,
      headers: { Location: "/dashboard" },
    });
  }
  return null;
}

export function meta() {
  return [{ title: "Set up 2FA - CloudCodeRemote" }];
}

type Step = "enable" | "scan" | "verify" | "backup";

export default function TwoFactorSetup() {
  const navigate = useNavigate();
  const [step, setStep] = useState<Step>("enable");
  const [password, setPassword] = useState("");
  const [totpUri, setTotpUri] = useState("");
  const [backupCodes, setBackupCodes] = useState<string[]>([]);
  const [code, setCode] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  const handleEnable = async (e: React.FormEvent) => {
    e.preventDefault();
    setError("");
    setLoading(true);

    const { data, error: err } = await authClient.twoFactor.enable({
      password,
    });

    if (err) {
      setError(err.message ?? "Failed to enable 2FA.");
      setLoading(false);
      return;
    }

    if (data?.totpURI) {
      setTotpUri(data.totpURI);
      setBackupCodes(data.backupCodes ?? []);
      setStep("scan");
    }
    setLoading(false);
  };

  const handleVerify = async (e: React.FormEvent) => {
    e.preventDefault();
    setError("");
    setLoading(true);

    const { error: err } = await authClient.twoFactor.verifyTotp({
      code,
    });

    if (err) {
      setError(err.message ?? "Invalid code. Try again.");
      setLoading(false);
      return;
    }

    setStep("backup");
    setLoading(false);
  };

  if (step === "enable") {
    return (
      <div className="flex min-h-screen items-center justify-center p-4">
        <Card className="w-full max-w-md">
          <CardHeader>
            <CardTitle className="text-2xl">Set up two-factor authentication</CardTitle>
            <CardDescription>
              Two-factor authentication is required. Enter your password to begin setup.
            </CardDescription>
          </CardHeader>
          <CardContent>
            <form onSubmit={handleEnable} className="flex flex-col gap-4">
              <div className="flex flex-col gap-2">
                <Label htmlFor="password">Confirm your password</Label>
                <Input
                  id="password"
                  type="password"
                  required
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="Your password"
                />
              </div>
              {error && (
                <p className="text-sm text-destructive">{error}</p>
              )}
              <Button type="submit" disabled={loading} className="w-full">
                {loading ? "Setting up..." : "Continue"}
              </Button>
            </form>
          </CardContent>
        </Card>
      </div>
    );
  }

  if (step === "scan") {
    const secret = new URL(totpUri).searchParams.get("secret") ?? "";

    return (
      <div className="flex min-h-screen items-center justify-center p-4">
        <Card className="w-full max-w-md">
          <CardHeader>
            <CardTitle className="text-2xl">Scan QR code</CardTitle>
            <CardDescription>
              Scan this QR code with your authenticator app (Google Authenticator, Authy, etc.), or enter the key manually.
            </CardDescription>
          </CardHeader>
          <CardContent className="flex flex-col items-center gap-6">
            <div className="rounded-lg bg-white p-4">
              <QRCode value={totpUri} size={200} />
            </div>
            <div className="w-full rounded-lg border bg-muted p-4 text-center">
              <p className="mb-1 text-xs text-muted-foreground">
                Or enter this key manually
              </p>
              <code className="select-all break-all font-mono text-sm font-medium">
                {secret}
              </code>
            </div>
            <Button onClick={() => setStep("verify")} className="w-full">
              I&apos;ve added the code
            </Button>
          </CardContent>
        </Card>
      </div>
    );
  }

  if (step === "verify") {
    return (
      <div className="flex min-h-screen items-center justify-center p-4">
        <Card className="w-full max-w-md">
          <CardHeader>
            <CardTitle className="text-2xl">Verify your code</CardTitle>
            <CardDescription>
              Enter the 6-digit code from your authenticator app to confirm setup.
            </CardDescription>
          </CardHeader>
          <CardContent>
            <form onSubmit={handleVerify} className="flex flex-col gap-4">
              <div className="flex flex-col gap-2">
                <Label htmlFor="code">Verification code</Label>
                <Input
                  id="code"
                  type="text"
                  inputMode="numeric"
                  pattern="[0-9]{6}"
                  maxLength={6}
                  required
                  autoComplete="one-time-code"
                  value={code}
                  onChange={(e) => setCode(e.target.value)}
                  placeholder="000000"
                  className="text-center text-lg tracking-widest"
                />
              </div>
              {error && (
                <p className="text-sm text-destructive">{error}</p>
              )}
              <Button type="submit" disabled={loading} className="w-full">
                {loading ? "Verifying..." : "Verify"}
              </Button>
              <Button
                type="button"
                variant="ghost"
                onClick={() => setStep("scan")}
              >
                Back to QR code
              </Button>
            </form>
          </CardContent>
        </Card>
      </div>
    );
  }

  return (
    <div className="flex min-h-screen items-center justify-center p-4">
      <Card className="w-full max-w-md">
        <CardHeader>
          <CardTitle className="text-2xl">Save your backup codes</CardTitle>
          <CardDescription>
            Store these codes in a safe place. Each code can only be used once to access your account if you lose your authenticator device.
          </CardDescription>
        </CardHeader>
        <CardContent className="flex flex-col gap-6">
          <div className="grid grid-cols-2 gap-2 rounded-lg border bg-muted p-4 font-mono text-sm">
            {backupCodes.map((c) => (
              <div key={c} className="text-center py-1">
                {c}
              </div>
            ))}
          </div>
          <Button
            onClick={() => navigate("/dashboard")}
            className="w-full"
          >
            I&apos;ve saved my backup codes
          </Button>
        </CardContent>
      </Card>
    </div>
  );
}
