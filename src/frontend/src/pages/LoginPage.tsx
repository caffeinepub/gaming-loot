import { Button } from "@/components/ui/button";
import { Link, useNavigate } from "@tanstack/react-router";
import { Loader2, Shield } from "lucide-react";
import { motion } from "motion/react";
import { useEffect } from "react";
import { useInternetIdentity } from "../hooks/useInternetIdentity";

export default function LoginPage() {
  const { login, clear, identity, isLoggingIn } = useInternetIdentity();
  const navigate = useNavigate();

  useEffect(() => {
    if (identity) {
      navigate({ to: "/dashboard" });
    }
  }, [identity, navigate]);

  const handleLogin = async () => {
    try {
      await login();
    } catch (caughtError: any) {
      if (caughtError?.message === "User is already authenticated") {
        await clear();
        setTimeout(() => login(), 300);
      }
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
            className="w-20 h-20 mx-auto mb-3 object-contain animate-bounce-coin"
          />
          <h1 className="font-display font-bold text-3xl uppercase text-foreground tracking-wider">
            GAMING LOOT
          </h1>
          <p className="text-muted-foreground text-sm mt-1">
            Earn real rewards by playing games
          </p>
        </div>

        <div
          className="bg-card border border-card-border rounded-2xl p-6 card-glow"
          data-ocid="login.card"
        >
          <h2 className="font-bold text-xl text-foreground mb-2">
            Welcome Back!
          </h2>
          <p className="text-muted-foreground text-sm mb-6">
            Sign in securely with Internet Identity — no password needed.
          </p>

          <Button
            onClick={handleLogin}
            disabled={isLoggingIn}
            className="w-full bg-primary text-primary-foreground hover:bg-primary/90 font-bold h-12 text-base"
            data-ocid="login.submit_button"
          >
            {isLoggingIn ? (
              <>
                <Loader2 className="mr-2 w-4 h-4 animate-spin" /> Signing In...
              </>
            ) : (
              <>
                <Shield className="mr-2 w-4 h-4" /> Login Securely
              </>
            )}
          </Button>

          <p className="text-center text-muted-foreground text-xs mt-4">
            New here?{" "}
            <Link
              to="/register"
              className="text-primary hover:underline font-medium"
              data-ocid="login.register_link"
            >
              Create Account
            </Link>
          </p>
        </div>

        <p className="text-center text-muted-foreground text-xs mt-6">
          <Link
            to="/"
            className="hover:text-foreground transition-colors"
            data-ocid="login.back_link"
          >
            ← Back to Home
          </Link>
        </p>
      </motion.div>
    </div>
  );
}
