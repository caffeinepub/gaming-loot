import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import { useQueryClient } from "@tanstack/react-query";
import { useNavigate } from "@tanstack/react-router";
import { CheckCircle, Coins, LogOut, Mail, Shield, User } from "lucide-react";
import { motion } from "motion/react";
import { toast } from "sonner";
import { useInternetIdentity } from "../hooks/useInternetIdentity";
import { useGetProfile } from "../hooks/useQueries";

export default function ProfilePage() {
  const { identity, clear } = useInternetIdentity();
  const { data: profile, isLoading } = useGetProfile();
  const queryClient = useQueryClient();
  const navigate = useNavigate();

  const handleLogout = async () => {
    await clear();
    queryClient.clear();
    toast.success("Logged out successfully");
    navigate({ to: "/" });
  };

  const coins = profile ? Number(profile.coins) : 0;
  const completedCount = profile ? profile.completedTasks.length : 0;
  const principal = identity?.getPrincipal().toString() ?? "";
  const shortPrincipal = principal
    ? `${principal.slice(0, 8)}...${principal.slice(-4)}`
    : "";

  const stats = [
    {
      label: "Total Coins",
      value: coins.toLocaleString(),
      icon: Coins,
      color: "text-coin",
    },
    {
      label: "Tasks Done",
      value: completedCount.toString(),
      icon: CheckCircle,
      color: "text-green-400",
    },
  ];

  return (
    <div className="px-4 py-5 space-y-5" data-ocid="profile.page">
      <h1 className="font-display font-bold text-2xl uppercase text-foreground">
        Profile
      </h1>

      {/* Avatar + Info */}
      <motion.div
        initial={{ opacity: 0, y: 15 }}
        animate={{ opacity: 1, y: 0 }}
        className="bg-card border border-card-border rounded-2xl p-5 text-center"
        data-ocid="profile.card"
      >
        <div className="w-16 h-16 rounded-full bg-primary/20 border-2 border-primary/40 flex items-center justify-center mx-auto mb-3">
          <User className="w-8 h-8 text-primary" />
        </div>
        {isLoading ? (
          <Skeleton
            className="h-5 w-40 mx-auto bg-secondary"
            data-ocid="profile.loading_state"
          />
        ) : (
          <>
            <p className="font-bold text-foreground text-lg">
              {profile?.email || "Gamer"}
            </p>
            <p className="text-muted-foreground text-xs mt-1 font-mono">
              {shortPrincipal}
            </p>
          </>
        )}
      </motion.div>

      {/* Stats */}
      <div className="grid grid-cols-2 gap-3">
        {stats.map((stat, i) => (
          <motion.div
            key={stat.label}
            initial={{ opacity: 0, y: 15 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: i * 0.08 }}
            className="bg-card border border-card-border rounded-xl p-4 text-center"
          >
            <stat.icon className={`w-6 h-6 mx-auto mb-1.5 ${stat.color}`} />
            <p className={`font-bold text-2xl ${stat.color}`}>{stat.value}</p>
            <p className="text-muted-foreground text-xs mt-0.5">{stat.label}</p>
          </motion.div>
        ))}
      </div>

      {/* Info */}
      <motion.div
        initial={{ opacity: 0, y: 15 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.2 }}
        className="bg-card border border-card-border rounded-2xl divide-y divide-border"
      >
        <div className="flex items-center gap-3 px-4 py-3.5">
          <Mail className="w-4 h-4 text-muted-foreground" />
          <div>
            <p className="text-xs text-muted-foreground">Email</p>
            <p className="text-sm text-foreground font-medium">
              {profile?.email || "Not set"}
            </p>
          </div>
        </div>
        <div className="flex items-center gap-3 px-4 py-3.5">
          <Shield className="w-4 h-4 text-muted-foreground" />
          <div>
            <p className="text-xs text-muted-foreground">Principal ID</p>
            <p className="text-sm text-foreground font-mono truncate">
              {shortPrincipal}
            </p>
          </div>
        </div>
        <div className="flex items-center gap-3 px-4 py-3.5">
          <Coins className="w-4 h-4 text-coin" />
          <div>
            <p className="text-xs text-muted-foreground">Coin Balance</p>
            <p className="text-sm text-coin font-bold">
              {coins.toLocaleString()} coins
            </p>
          </div>
        </div>
      </motion.div>

      {/* Completed Tasks */}
      {completedCount > 0 && (
        <motion.div
          initial={{ opacity: 0, y: 15 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.3 }}
          className="bg-card border border-card-border rounded-2xl p-4"
        >
          <h3 className="font-bold text-sm text-foreground mb-2 flex items-center gap-2">
            <CheckCircle className="w-4 h-4 text-green-400" />
            Completed Tasks ({completedCount})
          </h3>
          <div className="flex flex-wrap gap-2">
            {profile?.completedTasks.slice(0, 10).map((id, i) => (
              <span
                key={id.toString()}
                className="text-xs bg-green-500/10 text-green-400 border border-green-500/20 rounded-full px-2 py-0.5"
                data-ocid={`profile.task_badge.${i + 1}`}
              >
                Task #{id.toString()}
              </span>
            ))}
            {completedCount > 10 && (
              <span className="text-xs text-muted-foreground">
                +{completedCount - 10} more
              </span>
            )}
          </div>
        </motion.div>
      )}

      {/* Logout */}
      <Button
        onClick={handleLogout}
        variant="outline"
        className="w-full border-destructive/50 text-destructive hover:bg-destructive/10 font-medium"
        data-ocid="profile.logout_button"
      >
        <LogOut className="mr-2 w-4 h-4" />
        Log Out
      </Button>

      {/* Footer */}
      <p className="text-center text-muted-foreground text-xs pb-4">
        © {new Date().getFullYear()} Gaming Loot. Built with ❤️ using{" "}
        <a
          href={`https://caffeine.ai?utm_source=caffeine-footer&utm_medium=referral&utm_content=${encodeURIComponent(window.location.hostname)}`}
          target="_blank"
          rel="noopener noreferrer"
          className="text-primary hover:underline"
        >
          caffeine.ai
        </a>
      </p>
    </div>
  );
}
