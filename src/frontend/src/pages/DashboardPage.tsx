import { Skeleton } from "@/components/ui/skeleton";
import { Link } from "@tanstack/react-router";
import {
  ChevronRight,
  Coins,
  Gamepad2,
  Gift,
  ListTodo,
  Trophy,
  Zap,
} from "lucide-react";
import { motion } from "motion/react";
import { TaskType } from "../backend";
import { useGetProfile, useGetTasks } from "../hooks/useQueries";

export default function DashboardPage() {
  const { data: profile, isLoading: profileLoading } = useGetProfile();
  const { data: tasks } = useGetTasks();

  const coins = profile ? Number(profile.coins) : 0;
  const completedCount = profile ? profile.completedTasks.length : 0;
  const pendingTasks = tasks
    ? tasks.filter((t) => !profile?.completedTasks.includes(t.id))
    : [];

  const quickLinks = [
    {
      to: "/tasks",
      icon: ListTodo,
      label: "Tasks",
      desc: "Complete & earn",
      color: "from-blue-600/20 to-blue-900/10",
    },
    {
      to: "/games",
      icon: Gamepad2,
      label: "Mini Games",
      desc: "Play & win coins",
      color: "from-purple-600/20 to-purple-900/10",
    },
    {
      to: "/redeem",
      icon: Gift,
      label: "Redeem",
      desc: "Get your rewards",
      color: "from-orange-600/20 to-orange-900/10",
    },
  ];

  const rewardTiers = [
    {
      name: "Google Play ₹5",
      coins: 85,
      progress: Math.min((coins / 85) * 100, 100),
    },
    {
      name: "Google Play ₹50",
      coins: 500,
      progress: Math.min((coins / 500) * 100, 100),
    },
    {
      name: "Google Play ₹260",
      coins: 2600,
      progress: Math.min((coins / 2600) * 100, 100),
    },
    {
      name: "Free Fire 500 💎",
      coins: 5000,
      progress: Math.min((coins / 5000) * 100, 100),
    },
  ];

  return (
    <div className="px-4 py-5 space-y-5" data-ocid="dashboard.page">
      {/* Coin Balance Hero */}
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        className="bg-gradient-to-br from-primary/20 via-card to-card border border-primary/30 rounded-2xl p-5 text-center card-glow"
        data-ocid="dashboard.balance_card"
      >
        <p className="text-muted-foreground text-sm mb-1">Your Coin Balance</p>
        {profileLoading ? (
          <Skeleton
            className="h-12 w-32 mx-auto bg-secondary"
            data-ocid="dashboard.loading_state"
          />
        ) : (
          <div className="flex items-center justify-center gap-2">
            <Coins className="w-8 h-8 text-coin animate-bounce-coin" />
            <span className="font-display font-bold text-5xl text-coin">
              {coins.toLocaleString()}
            </span>
          </div>
        )}
        <p className="text-xs text-muted-foreground mt-2">
          {completedCount} tasks completed
        </p>
      </motion.div>

      {/* Quick Links */}
      <div className="grid grid-cols-3 gap-3">
        {quickLinks.map((item, i) => (
          <motion.div
            key={item.to}
            initial={{ opacity: 0, y: 15 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: i * 0.08 }}
          >
            <Link
              to={item.to}
              className={`flex flex-col items-center bg-gradient-to-br ${item.color} border border-card-border rounded-xl p-3 text-center hover:scale-105 transition-transform`}
              data-ocid={`dashboard.${item.label.toLowerCase().replace(" ", "_")}_link`}
            >
              <item.icon className="w-6 h-6 text-primary mb-1.5" />
              <span className="font-bold text-xs text-foreground">
                {item.label}
              </span>
              <span className="text-muted-foreground text-xs">{item.desc}</span>
            </Link>
          </motion.div>
        ))}
      </div>

      {/* Progress to next reward */}
      <motion.div
        initial={{ opacity: 0, y: 15 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.3 }}
        className="bg-card border border-card-border rounded-2xl p-4"
      >
        <div className="flex items-center gap-2 mb-4">
          <Trophy className="w-4 h-4 text-coin" />
          <h3 className="font-bold text-sm text-foreground">
            Progress to Rewards
          </h3>
        </div>
        <div className="space-y-3">
          {rewardTiers.map((tier) => (
            <div key={tier.name}>
              <div className="flex justify-between items-center mb-1">
                <span className="text-xs text-foreground">{tier.name}</span>
                <span className="text-xs text-muted-foreground">
                  {coins}/{tier.coins} coins
                </span>
              </div>
              <div className="h-1.5 bg-secondary rounded-full overflow-hidden">
                <div
                  className="h-full bg-primary rounded-full transition-all duration-500"
                  style={{ width: `${tier.progress}%` }}
                />
              </div>
            </div>
          ))}
        </div>
      </motion.div>

      {/* Pending tasks preview */}
      {pendingTasks.length > 0 && (
        <motion.div
          initial={{ opacity: 0, y: 15 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.4 }}
          className="bg-card border border-card-border rounded-2xl p-4"
        >
          <div className="flex items-center justify-between mb-3">
            <div className="flex items-center gap-2">
              <Zap className="w-4 h-4 text-primary" />
              <h3 className="font-bold text-sm text-foreground">
                Available Tasks
              </h3>
            </div>
            <Link
              to="/tasks"
              className="text-xs text-primary flex items-center"
              data-ocid="dashboard.tasks_link"
            >
              See all <ChevronRight className="w-3 h-3" />
            </Link>
          </div>
          <div className="space-y-2">
            {pendingTasks.slice(0, 3).map((task) => (
              <div
                key={task.id.toString()}
                className="flex items-center justify-between py-2 border-b border-border last:border-0"
              >
                <span className="text-sm text-foreground truncate flex-1">
                  {task.title}
                </span>
                <div className="flex items-center gap-1 ml-2">
                  <Coins className="w-3.5 h-3.5 text-coin" />
                  <span className="text-coin font-bold text-xs">
                    {task.coinReward.toString()}
                  </span>
                </div>
              </div>
            ))}
          </div>
        </motion.div>
      )}
    </div>
  );
}
