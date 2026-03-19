import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import {
  CheckCircle,
  Coins,
  Download,
  Loader2,
  Smartphone,
  Star,
  UserPlus,
} from "lucide-react";
import { motion } from "motion/react";
import { useState } from "react";
import { toast } from "sonner";
import { TaskType } from "../backend";
import type { Task } from "../backend";
import {
  useCompleteMultidayTask,
  useCompleteTask,
  useGetProfile,
  useGetTasks,
} from "../hooks/useQueries";

const sponsorIcons = [Download, UserPlus, Smartphone, Star];

function SponsoredTaskCard({
  task,
  isCompleted,
}: { task: Task; isCompleted: boolean }) {
  const { mutateAsync: completeTask, isPending } = useCompleteTask();
  const Icon = sponsorIcons[Number(task.id) % sponsorIcons.length];

  const handleComplete = async () => {
    try {
      const result = await completeTask(task.id);
      toast.success(`+${result.coinsRewarded} coins earned! 🎉`);
    } catch (e: any) {
      toast.error(e?.message || "Could not complete task");
    }
  };

  return (
    <motion.div
      initial={{ opacity: 0, y: 10 }}
      animate={{ opacity: 1, y: 0 }}
      className={`bg-card border rounded-xl p-4 flex items-center gap-3 ${
        isCompleted ? "border-border opacity-60" : "border-card-border"
      }`}
    >
      <div className="w-10 h-10 rounded-xl bg-secondary flex items-center justify-center flex-shrink-0">
        <Icon className="w-5 h-5 text-primary" />
      </div>
      <div className="flex-1 min-w-0">
        <p className="font-medium text-sm text-foreground truncate">
          {task.title}
        </p>
        <div className="flex items-center gap-1 mt-0.5">
          <Coins className="w-3 h-3 text-coin" />
          <span className="text-coin text-xs font-bold">
            +{task.coinReward.toString()} coins
          </span>
          <span className="text-xs text-muted-foreground ml-1">
            · Sponsored
          </span>
        </div>
      </div>
      {isCompleted ? (
        <CheckCircle className="w-5 h-5 text-green-500 flex-shrink-0" />
      ) : (
        <Button
          size="sm"
          onClick={handleComplete}
          disabled={isPending}
          className="bg-primary text-primary-foreground hover:bg-primary/90 text-xs px-3 h-8 flex-shrink-0"
          data-ocid="tasks.complete_button"
        >
          {isPending ? <Loader2 className="w-3 h-3 animate-spin" /> : "Earn"}
        </Button>
      )}
    </motion.div>
  );
}

function MultidayTaskCard({
  task,
  progress,
  completedTasks,
}: {
  task: Task;
  progress:
    | { day0: boolean; day1: boolean; day2: boolean; day3: boolean }
    | undefined;
  completedTasks: bigint[];
}) {
  const { mutateAsync: completeDay, isPending } = useCompleteMultidayTask();
  const days = ["Day 1", "Day 2", "Day 3", "Day 4"];
  const dayKeys: ("day0" | "day1" | "day2" | "day3")[] = [
    "day0",
    "day1",
    "day2",
    "day3",
  ];
  const isFullyCompleted = completedTasks.includes(task.id);

  const handleCompleteDay = async (day: number) => {
    try {
      const result = await completeDay({ taskId: task.id, day: BigInt(day) });
      toast.success(
        `Day ${day + 1} complete! +${result.coinsRewarded} coins 🏆`,
      );
    } catch (e: any) {
      toast.error(e?.message || "Could not complete day");
    }
  };

  return (
    <motion.div
      initial={{ opacity: 0, y: 10 }}
      animate={{ opacity: 1, y: 0 }}
      className="bg-card border border-card-border rounded-xl p-4"
    >
      <div className="flex items-start justify-between mb-3">
        <div>
          <p className="font-bold text-sm text-foreground">{task.title}</p>
          <div className="flex items-center gap-1 mt-0.5">
            <Coins className="w-3 h-3 text-coin" />
            <span className="text-coin text-xs font-bold">
              +{task.coinReward.toString()} coins total
            </span>
          </div>
        </div>
        {isFullyCompleted && <CheckCircle className="w-5 h-5 text-green-500" />}
      </div>
      <div className="grid grid-cols-4 gap-2">
        {days.map((day, i) => {
          const isDayDone = progress?.[dayKeys[i]] ?? false;
          return (
            <button
              key={dayKeys[i]}
              type="button"
              onClick={() => !isDayDone && !isPending && handleCompleteDay(i)}
              disabled={isDayDone || isPending}
              className={`flex flex-col items-center py-2 rounded-lg text-xs font-medium transition-all ${
                isDayDone
                  ? "bg-green-500/20 text-green-400 border border-green-500/30"
                  : "bg-secondary text-muted-foreground hover:bg-primary/20 hover:text-primary border border-border"
              }`}
              data-ocid={`tasks.day_button.${i + 1}`}
            >
              {isDayDone ? (
                <CheckCircle className="w-4 h-4 mb-0.5" />
              ) : (
                <span className="text-base">{i + 1}</span>
              )}
              <span>{day}</span>
            </button>
          );
        })}
      </div>
    </motion.div>
  );
}

export default function TasksPage() {
  const { data: profile } = useGetProfile();
  const { data: tasks, isLoading } = useGetTasks();

  const completedIds = profile?.completedTasks ?? [];
  const multiDayProgress = new Map(profile?.multiDayTaskProgress ?? []);

  const sponsoredTasks =
    tasks?.filter((t) => t.taskType === TaskType.sponsored) ?? [];
  const gameTasks = tasks?.filter((t) => t.taskType === TaskType.game) ?? [];
  const multidayTasks =
    tasks?.filter((t) => t.taskType === TaskType.multiday) ?? [];

  return (
    <div className="px-4 py-5" data-ocid="tasks.page">
      <h1 className="font-display font-bold text-2xl uppercase text-foreground mb-1">
        Tasks
      </h1>
      <p className="text-muted-foreground text-sm mb-4">
        Complete tasks to earn coins
      </p>

      <Tabs defaultValue="sponsored" className="w-full">
        <TabsList className="w-full bg-secondary border border-border mb-4">
          <TabsTrigger
            value="sponsored"
            className="flex-1 text-xs"
            data-ocid="tasks.sponsored_tab"
          >
            Sponsored
          </TabsTrigger>
          <TabsTrigger
            value="multiday"
            className="flex-1 text-xs"
            data-ocid="tasks.multiday_tab"
          >
            4-Day
          </TabsTrigger>
          <TabsTrigger
            value="game"
            className="flex-1 text-xs"
            data-ocid="tasks.game_tab"
          >
            Game
          </TabsTrigger>
        </TabsList>

        <TabsContent value="sponsored">
          {isLoading ? (
            <div className="space-y-3" data-ocid="tasks.loading_state">
              {[1, 2, 3].map((i) => (
                <Skeleton key={i} className="h-16 rounded-xl bg-secondary" />
              ))}
            </div>
          ) : sponsoredTasks.length === 0 ? (
            <div className="text-center py-12" data-ocid="tasks.empty_state">
              <p className="text-muted-foreground">
                No sponsored tasks available
              </p>
            </div>
          ) : (
            <div className="space-y-3" data-ocid="tasks.list">
              {sponsoredTasks.map((task, i) => (
                <div key={task.id.toString()} data-ocid={`tasks.item.${i + 1}`}>
                  <SponsoredTaskCard
                    task={task}
                    isCompleted={completedIds.includes(task.id)}
                  />
                </div>
              ))}
            </div>
          )}
        </TabsContent>

        <TabsContent value="multiday">
          {multidayTasks.length === 0 ? (
            <div
              className="text-center py-12"
              data-ocid="tasks.multiday_empty_state"
            >
              <p className="text-muted-foreground">
                No multi-day tasks available
              </p>
            </div>
          ) : (
            <div className="space-y-3">
              {multidayTasks.map((task) => (
                <MultidayTaskCard
                  key={task.id.toString()}
                  task={task}
                  progress={multiDayProgress.get(task.id)}
                  completedTasks={completedIds}
                />
              ))}
            </div>
          )}
        </TabsContent>

        <TabsContent value="game">
          {gameTasks.length === 0 ? (
            <div
              className="text-center py-12"
              data-ocid="tasks.game_empty_state"
            >
              <p className="text-muted-foreground">No game tasks available</p>
            </div>
          ) : (
            <div className="space-y-3">
              {gameTasks.map((task) => (
                <div
                  key={task.id.toString()}
                  data-ocid={`tasks.game-item-${task.id}`}
                >
                  <SponsoredTaskCard
                    task={task}
                    isCompleted={completedIds.includes(task.id)}
                  />
                </div>
              ))}
            </div>
          )}
        </TabsContent>
      </Tabs>
    </div>
  );
}
