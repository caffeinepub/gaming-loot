import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Link, useNavigate } from "@tanstack/react-router";
import { Loader2, Mail, Shield } from "lucide-react";
import { motion } from "motion/react";
import { useEffect, useState } from "react";
import { toast } from "sonner";
import { useInternetIdentity } from "../hooks/useInternetIdentity";
import { useGetProfile, useRegister } from "../hooks/useQueries";

export default function RegisterPage() {
  const { login, identity, isLoggingIn } = useInternetIdentity();
  const navigate = useNavigate();
  const { data: profile, isFetched } = useGetProfile();
  const { mutateAsync: register, isPending: isRegistering } = useRegister();
  const [email, setEmail] = useState("");
  const [step, setStep] = useState<"login" | "email">("login");
  const [emailError, setEmailError] = useState("");

  useEffect(() => {
    if (identity && profile !== undefined && profile !== null && isFetched) {
      navigate({ to: "/dashboard" });
    }
    if (identity && step === "login") {
      setStep("email");
    }
  }, [identity, profile, isFetched, step, navigate]);

  const handleLogin = async () => {
    try {
      await login();
    } catch (_error: any) {
      toast.error("Login failed. Please try again.");
    }
  };

  const handleRegister = async (e: React.FormEvent) => {
    e.preventDefault();
    setEmailError("");
    if (!email || !email.includes("@")) {
      setEmailError("Please enter a valid email address");
      return;
    }
    try {
      await register(email);
      toast.success("Account created! Welcome to Gaming Loot! 🎮");
      navigate({ to: "/dashboard" });
    } catch (e: any) {
      toast.error(e?.message || "Registration failed. Please try again.");
    }
  };

  return (
    <div className="min-h-screen bg-background flex flex-col items-center justify-center px-4">
      <motion.div
        initial={{ opacity: 0, y: 30 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.5 }}
        className="w-full max-w-sm"
      >
        <div className="text-center mb-8">
          <img
            src="/assets/generated/gaming-loot-logo-transparent.dim_200x200.png"
            alt="Gaming Loot"
            className="w-20 h-20 mx-auto mb-3 object-contain"
          />
          <h1 className="font-display font-bold text-3xl uppercase text-foreground tracking-wider">
            GAMING LOOT
          </h1>
          <p className="text-muted-foreground text-sm mt-1">
            Start earning rewards today
          </p>
        </div>

        <div
          className="bg-card border border-card-border rounded-2xl p-6 card-glow"
          data-ocid="register.card"
        >
          {step === "login" || !identity ? (
            <>
              <h2 className="font-bold text-xl text-foreground mb-2">
                Create Account
              </h2>
              <p className="text-muted-foreground text-sm mb-6">
                First, verify your identity securely.
              </p>
              <Button
                onClick={handleLogin}
                disabled={isLoggingIn}
                className="w-full bg-primary text-primary-foreground hover:bg-primary/90 font-bold h-12"
                data-ocid="register.login_button"
              >
                {isLoggingIn ? (
                  <>
                    <Loader2 className="mr-2 w-4 h-4 animate-spin" />{" "}
                    Connecting...
                  </>
                ) : (
                  <>
                    <Shield className="mr-2 w-4 h-4" /> Connect with Internet
                    Identity
                  </>
                )}
              </Button>
            </>
          ) : (
            <form onSubmit={handleRegister}>
              <h2 className="font-bold text-xl text-foreground mb-2">
                Almost there! 🎮
              </h2>
              <p className="text-muted-foreground text-sm mb-5">
                Enter your email to receive redemption codes.
              </p>
              <div className="space-y-4">
                <div>
                  <Label
                    htmlFor="email"
                    className="text-sm font-medium text-foreground"
                  >
                    Email Address
                  </Label>
                  <div className="relative mt-1.5">
                    <Mail className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
                    <Input
                      id="email"
                      type="email"
                      placeholder="you@example.com"
                      value={email}
                      onChange={(e) => setEmail(e.target.value)}
                      className="pl-10 bg-input border-border h-12"
                      autoComplete="email"
                      name="email"
                      data-ocid="register.email_input"
                    />
                  </div>
                  {emailError && (
                    <p
                      className="text-destructive text-xs mt-1"
                      data-ocid="register.email_error"
                    >
                      {emailError}
                    </p>
                  )}
                </div>
                <Button
                  type="submit"
                  disabled={isRegistering}
                  className="w-full bg-primary text-primary-foreground hover:bg-primary/90 font-bold h-12"
                  data-ocid="register.submit_button"
                >
                  {isRegistering ? (
                    <>
                      <Loader2 className="mr-2 w-4 h-4 animate-spin" /> Setting
                      up...
                    </>
                  ) : (
                    "Start Earning! 🚀"
                  )}
                </Button>
              </div>
            </form>
          )}

          <p className="text-center text-muted-foreground text-xs mt-4">
            Already have an account?{" "}
            <Link
              to="/login"
              className="text-primary hover:underline font-medium"
              data-ocid="register.login_link"
            >
              Login
            </Link>
          </p>
        </div>
      </motion.div>
    </div>
  );
}
