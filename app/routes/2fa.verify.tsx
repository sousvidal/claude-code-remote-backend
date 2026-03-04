import { useState } from "react";
import { useNavigate } from "react-router";
import { authClient } from "~/lib/auth-client";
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

export function meta() {
  return [{ title: "Verify 2FA - CloudCodeRemote" }];
}

export default function TwoFactorVerify() {
  const navigate = useNavigate();
  const [code, setCode] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);
  const [useBackup, setUseBackup] = useState(false);

  const handleVerify = async (e: React.FormEvent) => {
    e.preventDefault();
    setError("");
    setLoading(true);

    if (useBackup) {
      const { error: err } = await authClient.twoFactor.verifyBackupCode({
        code,
      });
      if (err) {
        setError(err.message ?? "Invalid backup code.");
        setLoading(false);
        return;
      }
    } else {
      const { error: err } = await authClient.twoFactor.verifyTotp({
        code,
      });
      if (err) {
        setError(err.message ?? "Invalid code. Try again.");
        setLoading(false);
        return;
      }
    }

    navigate("/dashboard");
  };

  return (
    <div className="flex min-h-screen items-center justify-center p-4">
      <Card className="w-full max-w-md">
        <CardHeader>
          <CardTitle className="text-2xl">Two-factor authentication</CardTitle>
          <CardDescription>
            {useBackup
              ? "Enter one of your backup codes."
              : "Enter the 6-digit code from your authenticator app."}
          </CardDescription>
        </CardHeader>
        <CardContent>
          <form onSubmit={handleVerify} className="flex flex-col gap-4">
            <div className="flex flex-col gap-2">
              <Label htmlFor="code">
                {useBackup ? "Backup code" : "Verification code"}
              </Label>
              <Input
                id="code"
                type="text"
                inputMode={useBackup ? "text" : "numeric"}
                pattern={useBackup ? undefined : "[0-9]{6}"}
                maxLength={useBackup ? undefined : 6}
                required
                autoComplete="one-time-code"
                value={code}
                onChange={(e) => setCode(e.target.value)}
                placeholder={useBackup ? "Backup code" : "000000"}
                className={useBackup ? "" : "text-center text-lg tracking-widest"}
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
              onClick={() => {
                setUseBackup(!useBackup);
                setCode("");
                setError("");
              }}
            >
              {useBackup
                ? "Use authenticator code instead"
                : "Use a backup code instead"}
            </Button>
          </form>
        </CardContent>
      </Card>
    </div>
  );
}
