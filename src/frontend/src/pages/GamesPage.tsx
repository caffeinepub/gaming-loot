import { Button } from "@/components/ui/button";
import { Coins, Loader2 } from "lucide-react";
import { AnimatePresence, motion } from "motion/react";
import { useCallback, useEffect, useRef, useState } from "react";
import { toast } from "sonner";
import { usePlayGame } from "../hooks/useQueries";

// Coin Flip Game
function CoinFlipGame() {
  const { mutateAsync: playGame, isPending } = usePlayGame();
  const [flipping, setFlipping] = useState(false);
  const [result, setResult] = useState<{
    side: "heads" | "tails";
    won: boolean;
    coins: number;
  } | null>(null);
  const [choice, setChoice] = useState<"heads" | "tails">("heads");

  const handleFlip = async () => {
    if (isPending || flipping) return;
    setFlipping(true);
    setResult(null);
    try {
      const gameResult = await playGame();
      const side = Math.random() > 0.5 ? "heads" : "tails";
      const won = gameResult.coinsRewarded > 0;
      const coins = Number(gameResult.coinsRewarded);
      setTimeout(() => {
        setResult({ side, won, coins });
        setFlipping(false);
        if (won) toast.success(`You won ${coins} coins! 🎉`);
        else toast.error("Better luck next time!");
      }, 1200);
    } catch (e: any) {
      setFlipping(false);
      toast.error(e?.message || "Game failed");
    }
  };

  return (
    <div className="bg-card border border-card-border rounded-2xl p-5">
      <h3 className="font-bold text-lg text-foreground mb-1">🪙 Coin Flip</h3>
      <p className="text-muted-foreground text-sm mb-4">
        Pick heads or tails — 50% win chance
      </p>

      <div className="flex gap-3 mb-4">
        {(["heads", "tails"] as const).map((side) => (
          <button
            key={side}
            type="button"
            onClick={() => setChoice(side)}
            className={`flex-1 py-2 rounded-xl text-sm font-bold capitalize transition-all ${
              choice === side
                ? "bg-primary text-primary-foreground"
                : "bg-secondary text-muted-foreground hover:text-foreground"
            }`}
            data-ocid={`games.coinflip_${side}_toggle`}
          >
            {side === "heads" ? "👑 Heads" : "✨ Tails"}
          </button>
        ))}
      </div>

      <div className="flex justify-center my-5">
        <motion.div
          animate={flipping ? { rotateY: [0, 180, 360, 540, 720] } : {}}
          transition={{ duration: 1.2, ease: "easeInOut" }}
          className="w-20 h-20 rounded-full bg-gradient-to-br from-yellow-400 to-yellow-600 flex items-center justify-center text-4xl shadow-coin"
        >
          {flipping
            ? "🔄"
            : result
              ? result.side === "heads"
                ? "👑"
                : "✨"
              : "🪙"}
        </motion.div>
      </div>

      {result && (
        <motion.div
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          className={`text-center mb-3 py-2 rounded-lg ${
            result.won
              ? "bg-green-500/20 text-green-400"
              : "bg-red-500/20 text-red-400"
          }`}
        >
          {result.won
            ? `🎉 You won ${result.coins} coins!`
            : "😢 Better luck next time!"}
        </motion.div>
      )}

      <Button
        onClick={handleFlip}
        disabled={isPending || flipping}
        className="w-full bg-primary text-primary-foreground hover:bg-primary/90 font-bold"
        data-ocid="games.coinflip_button"
      >
        {flipping ? (
          <>
            <Loader2 className="mr-2 w-4 h-4 animate-spin" /> Flipping...
          </>
        ) : (
          "Flip Coin"
        )}
      </Button>
    </div>
  );
}

// Scratch Card Game
function ScratchCardGame() {
  const { mutateAsync: playGame } = usePlayGame();
  const [revealed, setRevealed] = useState<number[]>([]);
  const [tiles] = useState(() =>
    Array.from(
      { length: 9 },
      (_, i) => ["💎", "⭐", "🪙", "🎮", "🔥", "💰", "🎯", "🏆", "✨"][i],
    ),
  );
  const [gameResult, setGameResult] = useState<{
    won: boolean;
    coins: number;
  } | null>(null);
  const [isPlaying, setIsPlaying] = useState(false);

  const handleReveal = async (index: number) => {
    if (revealed.includes(index) || isPlaying) return;
    const newRevealed = [...revealed, index];
    setRevealed(newRevealed);

    if (newRevealed.length === 3 && !gameResult) {
      setIsPlaying(true);
      try {
        const result = await playGame();
        const won = result.coinsRewarded > 0;
        const coins = Number(result.coinsRewarded);
        setGameResult({ won, coins });
        if (won) toast.success(`🎉 Scratch revealed ${coins} coins!`);
        else toast.error("No luck this time!");
      } catch (e: any) {
        toast.error(e?.message || "Game failed");
      } finally {
        setIsPlaying(false);
      }
    }
  };

  const reset = () => {
    setRevealed([]);
    setGameResult(null);
  };

  return (
    <div className="bg-card border border-card-border rounded-2xl p-5">
      <h3 className="font-bold text-lg text-foreground mb-1">
        🃏 Scratch Card
      </h3>
      <p className="text-muted-foreground text-sm mb-4">
        Scratch 3 tiles to reveal your reward
      </p>

      <div className="grid grid-cols-3 gap-2 mb-4">
        {tiles.map((tile, i) => (
          <button
            key={tile}
            type="button"
            onClick={() => handleReveal(i)}
            disabled={revealed.length >= 3 && !revealed.includes(i)}
            className={`aspect-square rounded-xl flex items-center justify-center text-2xl transition-all ${
              revealed.includes(i)
                ? "bg-primary/20 border border-primary/40"
                : "bg-secondary border border-border hover:border-primary/40 hover:bg-primary/10"
            }`}
            data-ocid={`games.scratch_tile.${i + 1}`}
          >
            <AnimatePresence>
              {revealed.includes(i) ? (
                <motion.span
                  key="revealed"
                  initial={{ scale: 0 }}
                  animate={{ scale: 1 }}
                  transition={{ type: "spring", stiffness: 400 }}
                >
                  {tile}
                </motion.span>
              ) : (
                <span className="text-muted-foreground text-sm">?</span>
              )}
            </AnimatePresence>
          </button>
        ))}
      </div>

      {gameResult && (
        <motion.div
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          className={`text-center mb-3 py-2 rounded-lg ${
            gameResult.won
              ? "bg-green-500/20 text-green-400"
              : "bg-red-500/20 text-red-400"
          }`}
        >
          {gameResult.won
            ? `🎉 You won ${gameResult.coins} coins!`
            : "😢 Try again!"}
        </motion.div>
      )}

      {(gameResult || revealed.length >= 3) && (
        <Button
          onClick={reset}
          variant="outline"
          className="w-full border-border"
          data-ocid="games.scratch_reset_button"
        >
          Play Again
        </Button>
      )}
      {revealed.length < 3 && !gameResult && (
        <p className="text-center text-xs text-muted-foreground">
          Tap tiles to scratch ({3 - revealed.length} left)
        </p>
      )}
    </div>
  );
}

// Spin Wheel Game
const SEGMENTS = [
  { label: "50", color: "#FF6A3D", coins: 50 },
  { label: "MISS", color: "#2A3246", coins: 0 },
  { label: "100", color: "#6C5CE7", coins: 100 },
  { label: "MISS", color: "#2A3246", coins: 0 },
  { label: "25", color: "#00B894", coins: 25 },
  { label: "MISS", color: "#2A3246", coins: 0 },
  { label: "200", color: "#FDCB6E", coins: 200 },
  { label: "MISS", color: "#2A3246", coins: 0 },
];

function SpinWheelGame() {
  const { mutateAsync: playGame, isPending } = usePlayGame();
  const [rotation, setRotation] = useState(0);
  const [spinning, setSpinning] = useState(false);
  const [result, setResult] = useState<{ won: boolean; coins: number } | null>(
    null,
  );
  const currentRotation = useRef(0);

  const handleSpin = async () => {
    if (spinning || isPending) return;
    setSpinning(true);
    setResult(null);
    const spinAmount = 1440 + Math.random() * 720;
    const newRotation = currentRotation.current + spinAmount;
    currentRotation.current = newRotation;
    setRotation(newRotation);

    try {
      const gameResult = await playGame();
      setTimeout(() => {
        const won = gameResult.coinsRewarded > 0;
        const coins = Number(gameResult.coinsRewarded);
        setResult({ won, coins });
        setSpinning(false);
        if (won) toast.success(`🎰 Spin won you ${coins} coins!`);
        else toast.error("No win this time!");
      }, 3200);
    } catch (e: any) {
      setSpinning(false);
      toast.error(e?.message || "Game failed");
    }
  };

  const size = 220;
  const cx = size / 2;
  const cy = size / 2;
  const r = size / 2 - 8;
  const segCount = SEGMENTS.length;
  const angle = (2 * Math.PI) / segCount;

  return (
    <div className="bg-card border border-card-border rounded-2xl p-5">
      <h3 className="font-bold text-lg text-foreground mb-1">🎰 Spin Wheel</h3>
      <p className="text-muted-foreground text-sm mb-4">
        Spin to win bonus coins!
      </p>

      <div className="flex justify-center mb-4 relative">
        <div className="absolute top-0 left-1/2 -translate-x-1/2 z-10">
          <div className="w-0 h-0 border-l-[10px] border-r-[10px] border-t-[20px] border-l-transparent border-r-transparent border-t-primary" />
        </div>
        <motion.svg
          aria-label="Spin Wheel"
          width={size}
          height={size}
          viewBox={`0 0 ${size} ${size}`}
          animate={{ rotate: rotation }}
          transition={{ duration: 3, ease: "easeOut" }}
          role="img"
          style={{ transformOrigin: "center" }}
          data-ocid="games.spin_wheel"
        >
          <title>Spin Wheel</title>
          {SEGMENTS.map((seg, i) => {
            const startAngle = i * angle - Math.PI / 2;
            const endAngle = (i + 1) * angle - Math.PI / 2;
            const x1 = cx + r * Math.cos(startAngle);
            const y1 = cy + r * Math.sin(startAngle);
            const x2 = cx + r * Math.cos(endAngle);
            const y2 = cy + r * Math.sin(endAngle);
            const midAngle = startAngle + angle / 2;
            const tx = cx + r * 0.65 * Math.cos(midAngle);
            const ty = cy + r * 0.65 * Math.sin(midAngle);

            return (
              <g key={seg.label + seg.color}>
                <path
                  d={`M ${cx} ${cy} L ${x1} ${y1} A ${r} ${r} 0 0 1 ${x2} ${y2} Z`}
                  fill={seg.color}
                  stroke="#0B0F18"
                  strokeWidth="1"
                />
                <text
                  x={tx}
                  y={ty}
                  textAnchor="middle"
                  dominantBaseline="middle"
                  fill="white"
                  fontSize="11"
                  fontWeight="700"
                  transform={`rotate(${(midAngle * 180) / Math.PI + 90}, ${tx}, ${ty})`}
                >
                  {seg.label}
                </text>
              </g>
            );
          })}
          <circle
            cx={cx}
            cy={cy}
            r="12"
            fill="#1A2030"
            stroke="#FF6A3D"
            strokeWidth="2"
          />
        </motion.svg>
      </div>

      {result && (
        <motion.div
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          className={`text-center mb-3 py-2 rounded-lg ${
            result.won
              ? "bg-green-500/20 text-green-400"
              : "bg-red-500/20 text-red-400"
          }`}
        >
          {result.won
            ? `🎉 You won ${result.coins} coins!`
            : "😢 No win, spin again!"}
        </motion.div>
      )}

      <Button
        onClick={handleSpin}
        disabled={spinning || isPending}
        className="w-full bg-primary text-primary-foreground hover:bg-primary/90 font-bold"
        data-ocid="games.spin_button"
      >
        {spinning ? (
          <>
            <Loader2 className="mr-2 w-4 h-4 animate-spin" /> Spinning...
          </>
        ) : (
          "🎰 Spin!"
        )}
      </Button>
    </div>
  );
}

// ─── Racing Game ─────────────────────────────────────────────────────────────

const CANVAS_W = 320;
const CANVAS_H = 200;
const ROAD_LEFT = 60;
const ROAD_RIGHT = 260;
const ROAD_W = ROAD_RIGHT - ROAD_LEFT;
const LANE_W = ROAD_W / 3;
const CAR_W = 28;
const CAR_H = 44;
const OBS_W = 30;
const OBS_H = 46;

type RacingState = "idle" | "playing" | "over";

interface Obstacle {
  x: number;
  y: number;
  color: string;
}

function drawRoad(ctx: CanvasRenderingContext2D, offset: number) {
  // Sky / background
  ctx.fillStyle = "#1a1a2e";
  ctx.fillRect(0, 0, CANVAS_W, CANVAS_H);

  // Grass
  ctx.fillStyle = "#16213e";
  ctx.fillRect(0, 0, ROAD_LEFT, CANVAS_H);
  ctx.fillRect(ROAD_RIGHT, 0, CANVAS_W - ROAD_RIGHT, CANVAS_H);

  // Road
  ctx.fillStyle = "#2d2d3a";
  ctx.fillRect(ROAD_LEFT, 0, ROAD_W, CANVAS_H);

  // Road edges
  ctx.strokeStyle = "#ffffff";
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.moveTo(ROAD_LEFT, 0);
  ctx.lineTo(ROAD_LEFT, CANVAS_H);
  ctx.stroke();
  ctx.beginPath();
  ctx.moveTo(ROAD_RIGHT, 0);
  ctx.lineTo(ROAD_RIGHT, CANVAS_H);
  ctx.stroke();

  // Lane dividers
  ctx.strokeStyle = "#ffffff66";
  ctx.lineWidth = 2;
  ctx.setLineDash([20, 20]);
  ctx.lineDashOffset = -offset % 40;
  for (let lane = 1; lane < 3; lane++) {
    const lx = ROAD_LEFT + lane * LANE_W;
    ctx.beginPath();
    ctx.moveTo(lx, 0);
    ctx.lineTo(lx, CANVAS_H);
    ctx.stroke();
  }
  ctx.setLineDash([]);
}

function drawCar(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  color: string,
  isPlayer: boolean,
) {
  const w = CAR_W;
  const h = CAR_H;
  // Body
  ctx.fillStyle = color;
  ctx.beginPath();
  ctx.roundRect(x - w / 2, y - h / 2, w, h, 5);
  ctx.fill();
  // Windshield
  ctx.fillStyle = isPlayer ? "#80d4ff" : "#ffaa80";
  const ww = w * 0.65;
  const wh = h * 0.28;
  ctx.fillRect(x - ww / 2, y - h / 2 + 4, ww, wh);
  // Wheels
  ctx.fillStyle = "#111";
  const wheelH = h * 0.2;
  const wheelW = 7;
  ctx.fillRect(x - w / 2 - 3, y - h / 2 + 4, wheelW, wheelH);
  ctx.fillRect(x + w / 2 - 4, y - h / 2 + 4, wheelW, wheelH);
  ctx.fillRect(x - w / 2 - 3, y + h / 2 - wheelH - 4, wheelW, wheelH);
  ctx.fillRect(x + w / 2 - 4, y + h / 2 - wheelH - 4, wheelW, wheelH);
}

function RacingGame() {
  const { mutateAsync: playGame, isPending } = usePlayGame();
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const stateRef = useRef<RacingState>("idle");
  const playerXRef = useRef(ROAD_LEFT + ROAD_W / 2);
  const obstaclesRef = useRef<Obstacle[]>([]);
  const scoreRef = useRef(0);
  const speedRef = useRef(3);
  const roadOffsetRef = useRef(0);
  const rafRef = useRef<number>(0);
  const keysRef = useRef<{ left: boolean; right: boolean }>({
    left: false,
    right: false,
  });

  const [gameState, setGameState] = useState<RacingState>("idle");
  const [score, setScore] = useState(0);
  const [coinsEarned, setCoinsEarned] = useState(0);
  const [submitting, setSubmitting] = useState(false);

  const OBS_COLORS = ["#e74c3c", "#3498db", "#2ecc71", "#f39c12", "#9b59b6"];

  const stopGame = useCallback(() => {
    if (rafRef.current) cancelAnimationFrame(rafRef.current);
  }, []);

  const endGame = useCallback(async () => {
    stateRef.current = "over";
    stopGame();
    setGameState("over");
    setScore(scoreRef.current);
    setSubmitting(true);
    try {
      const result = await playGame();
      const coins = Number(result.coinsRewarded);
      setCoinsEarned(coins);
      if (coins > 0) toast.success(`🏎️ Race ended! You earned ${coins} coins!`);
      else toast.error("Race over! Keep playing to earn coins.");
    } catch (e: any) {
      toast.error(e?.message || "Failed to submit score");
    } finally {
      setSubmitting(false);
    }
  }, [playGame, stopGame]);

  const startGame = useCallback(() => {
    stateRef.current = "playing";
    playerXRef.current = ROAD_LEFT + ROAD_W / 2;
    obstaclesRef.current = [];
    scoreRef.current = 0;
    speedRef.current = 3;
    roadOffsetRef.current = 0;
    setGameState("playing");
    setScore(0);
    setCoinsEarned(0);
  }, []);

  // Keyboard controls
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.type === "keydown") {
        if (e.key === "ArrowLeft") keysRef.current.left = true;
        if (e.key === "ArrowRight") keysRef.current.right = true;
      } else {
        if (e.key === "ArrowLeft") keysRef.current.left = false;
        if (e.key === "ArrowRight") keysRef.current.right = false;
      }
    };
    window.addEventListener("keydown", onKey);
    window.addEventListener("keyup", onKey);
    return () => {
      window.removeEventListener("keydown", onKey);
      window.removeEventListener("keyup", onKey);
    };
  }, []);

  // Game loop
  useEffect(() => {
    if (gameState !== "playing") return;
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    let frameCount = 0;

    const loop = () => {
      if (stateRef.current !== "playing") return;

      frameCount++;
      scoreRef.current++;
      roadOffsetRef.current += speedRef.current;

      // Speed up over time
      if (frameCount % 300 === 0)
        speedRef.current = Math.min(speedRef.current + 0.5, 10);

      // Move player
      const moveSpeed = 4;
      if (keysRef.current.left)
        playerXRef.current = Math.max(
          ROAD_LEFT + CAR_W / 2 + 4,
          playerXRef.current - moveSpeed,
        );
      if (keysRef.current.right)
        playerXRef.current = Math.min(
          ROAD_RIGHT - CAR_W / 2 - 4,
          playerXRef.current + moveSpeed,
        );

      // Spawn obstacles
      if (frameCount % 60 === 0) {
        const laneIdx = Math.floor(Math.random() * 3);
        const ox = ROAD_LEFT + laneIdx * LANE_W + LANE_W / 2;
        obstaclesRef.current.push({
          x: ox,
          y: -OBS_H / 2,
          color: OBS_COLORS[Math.floor(Math.random() * OBS_COLORS.length)],
        });
      }

      // Move obstacles
      obstaclesRef.current = obstaclesRef.current
        .map((o) => ({ ...o, y: o.y + speedRef.current }))
        .filter((o) => o.y < CANVAS_H + OBS_H);

      // Collision
      const px = playerXRef.current;
      const py = CANVAS_H - 40;
      for (const obs of obstaclesRef.current) {
        if (
          Math.abs(obs.x - px) < (CAR_W + OBS_W) / 2 - 4 &&
          Math.abs(obs.y - py) < (CAR_H + OBS_H) / 2 - 6
        ) {
          endGame();
          return;
        }
      }

      // Draw
      drawRoad(ctx, roadOffsetRef.current);
      for (const obs of obstaclesRef.current) {
        drawCar(ctx, obs.x, obs.y, obs.color, false);
      }
      drawCar(ctx, playerXRef.current, py, "#00d2ff", true);

      // Score
      ctx.fillStyle = "#ffffffcc";
      ctx.font = "bold 13px monospace";
      ctx.fillText(`Score: ${scoreRef.current}`, 8, 18);

      rafRef.current = requestAnimationFrame(loop);
    };

    rafRef.current = requestAnimationFrame(loop);
    return () => {
      if (rafRef.current) cancelAnimationFrame(rafRef.current);
    };
  }, [gameState, endGame]);

  // Idle / over screen on canvas
  useEffect(() => {
    if (gameState === "playing") return;
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;
    drawRoad(ctx, 0);
    drawCar(ctx, ROAD_LEFT + ROAD_W / 2, CANVAS_H - 40, "#00d2ff", true);
    if (gameState === "over") {
      ctx.fillStyle = "rgba(0,0,0,0.65)";
      ctx.fillRect(0, 0, CANVAS_W, CANVAS_H);
      ctx.fillStyle = "#ff5555";
      ctx.font = "bold 26px sans-serif";
      ctx.textAlign = "center";
      ctx.fillText("GAME OVER", CANVAS_W / 2, 80);
      ctx.fillStyle = "#ffffff";
      ctx.font = "14px sans-serif";
      ctx.fillText(`Score: ${scoreRef.current}`, CANVAS_W / 2, 108);
      ctx.textAlign = "left";
    }
  }, [gameState]);

  return (
    <div
      className="bg-card border border-card-border rounded-2xl p-5"
      data-ocid="games.racing_panel"
    >
      <h3 className="font-bold text-lg text-foreground mb-1">🏎️ Road Racer</h3>
      <p className="text-muted-foreground text-sm mb-3">
        Dodge traffic and survive as long as possible!
      </p>

      <div className="flex justify-center mb-3">
        <canvas
          ref={canvasRef}
          width={CANVAS_W}
          height={CANVAS_H}
          className="rounded-xl border border-border"
          style={{ maxWidth: "100%" }}
          data-ocid="games.racing_canvas"
        />
      </div>

      {gameState === "over" && (
        <motion.div
          initial={{ opacity: 0, y: 8 }}
          animate={{ opacity: 1, y: 0 }}
          className="text-center mb-3"
        >
          <p className="text-sm text-muted-foreground mb-1">
            Final score:{" "}
            <span className="text-foreground font-bold">{score}</span>
          </p>
          {submitting ? (
            <p className="text-xs text-muted-foreground flex items-center justify-center gap-1">
              <Loader2 className="w-3 h-3 animate-spin" /> Calculating coins...
            </p>
          ) : (
            <p
              className={`text-sm font-bold ${coinsEarned > 0 ? "text-green-400" : "text-muted-foreground"}`}
            >
              {coinsEarned > 0
                ? `+${coinsEarned} coins earned!`
                : "No coins this run"}
            </p>
          )}
        </motion.div>
      )}

      {gameState !== "playing" ? (
        <Button
          onClick={startGame}
          disabled={isPending || submitting}
          className="w-full bg-primary text-primary-foreground font-bold mb-3"
          data-ocid="games.racing_start_button"
        >
          {gameState === "over" ? "🔁 Play Again" : "🏎️ Start Race"}
        </Button>
      ) : (
        <div className="flex gap-3">
          <button
            type="button"
            onPointerDown={() => {
              keysRef.current.left = true;
            }}
            onPointerUp={() => {
              keysRef.current.left = false;
            }}
            onPointerLeave={() => {
              keysRef.current.left = false;
            }}
            className="flex-1 py-4 bg-secondary border border-border rounded-xl text-2xl active:bg-primary/20 select-none"
            data-ocid="games.racing_left_button"
          >
            ◀
          </button>
          <button
            type="button"
            onPointerDown={() => {
              keysRef.current.right = true;
            }}
            onPointerUp={() => {
              keysRef.current.right = false;
            }}
            onPointerLeave={() => {
              keysRef.current.right = false;
            }}
            className="flex-1 py-4 bg-secondary border border-border rounded-xl text-2xl active:bg-primary/20 select-none"
            data-ocid="games.racing_right_button"
          >
            ▶
          </button>
        </div>
      )}
    </div>
  );
}

// ─── Fighting Game ────────────────────────────────────────────────────────────

const FW = 320;
const FH = 160;

type FightState = "idle" | "playing" | "over";

function drawFighter(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  color: string,
  flipped: boolean,
  action: string,
) {
  ctx.save();
  if (flipped) {
    ctx.translate(x, y);
    ctx.scale(-1, 1);
    ctx.translate(-x, -y);
  }

  // Shadow
  ctx.fillStyle = "rgba(0,0,0,0.3)";
  ctx.beginPath();
  ctx.ellipse(x, y + 2, 18, 6, 0, 0, Math.PI * 2);
  ctx.fill();

  const isAttacking = action === "punch" || action === "kick";
  const isBlocking = action === "block";

  // Legs
  ctx.fillStyle = isBlocking ? "#555" : color;
  ctx.fillRect(x - 10, y - 26, 8, 24);
  ctx.fillRect(x + 2, y - 26, 8, 24);

  // Body
  ctx.fillStyle = color;
  ctx.beginPath();
  ctx.roundRect(x - 13, y - 56, 26, 30, 4);
  ctx.fill();

  // Arms
  if (isAttacking) {
    ctx.fillStyle = color;
    ctx.fillRect(x + 10, y - 56, 20, 8); // extended punch arm
    ctx.fillRect(x - 13, y - 56, -8, 8);
  } else if (isBlocking) {
    ctx.fillStyle = "#8080ff";
    ctx.fillRect(x + 8, y - 62, 8, 22); // shield arm raised
    ctx.fillRect(x - 13, y - 56, -6, 8);
  } else {
    ctx.fillStyle = color;
    ctx.fillRect(x + 13, y - 56, 8, 14);
    ctx.fillRect(x - 13, y - 56, -8, 14);
  }

  // Head
  ctx.fillStyle = color;
  ctx.beginPath();
  ctx.arc(x, y - 64, 14, 0, Math.PI * 2);
  ctx.fill();
  // Eyes
  ctx.fillStyle = "#fff";
  ctx.fillRect(x - 8, y - 68, 5, 4);
  ctx.fillRect(x + 3, y - 68, 5, 4);
  ctx.fillStyle = "#111";
  ctx.fillRect(x - 6, y - 67, 3, 3);
  ctx.fillRect(x + 5, y - 67, 3, 3);

  ctx.restore();
}

function drawHPBar(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  w: number,
  hp: number,
  maxHp: number,
  label: string,
) {
  ctx.fillStyle = "#333";
  ctx.fillRect(x, y, w, 10);
  const ratio = Math.max(0, hp / maxHp);
  ctx.fillStyle =
    ratio > 0.5 ? "#2ecc71" : ratio > 0.25 ? "#f39c12" : "#e74c3c";
  ctx.fillRect(x, y, w * ratio, 10);
  ctx.strokeStyle = "#666";
  ctx.lineWidth = 1;
  ctx.strokeRect(x, y, w, 10);
  ctx.fillStyle = "#fff";
  ctx.font = "bold 9px sans-serif";
  ctx.textAlign = "center";
  ctx.fillText(label, x + w / 2, y + 9);
}

function FightingGame() {
  const { mutateAsync: playGame, isPending } = usePlayGame();
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const [fightState, setFightState] = useState<FightState>("idle");
  const [playerHP, setPlayerHP] = useState(100);
  const [cpuHP, setCpuHP] = useState(100);
  const [playerAction, setPlayerAction] = useState("idle");
  const [cpuAction, setCpuAction] = useState("idle");
  const [log, setLog] = useState("");
  const [coinsEarned, setCoinsEarned] = useState(0);
  const [submitting, setSubmitting] = useState(false);
  const [winner, setWinner] = useState<"player" | "cpu" | null>(null);

  const isBlockingRef = useRef(false);
  const fightStateRef = useRef<FightState>("idle");
  const playerHPRef = useRef(100);
  const cpuHPRef = useRef(100);
  const cpuTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  const actionTimeoutRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  const endFight = useCallback(
    async (result: "player" | "cpu") => {
      fightStateRef.current = "over";
      setFightState("over");
      setWinner(result);
      if (cpuTimerRef.current) clearTimeout(cpuTimerRef.current);
      if (result === "player") {
        setSubmitting(true);
        try {
          const r = await playGame();
          const coins = Number(r.coinsRewarded);
          setCoinsEarned(coins);
          toast.success(
            coins > 0 ? `🥊 Victory! +${coins} coins!` : "🥊 You won!",
          );
        } catch (e: any) {
          toast.error(e?.message || "Failed to submit");
        } finally {
          setSubmitting(false);
        }
      } else {
        toast.error("💀 You were defeated!");
      }
    },
    [playGame],
  );

  const scheduleCpuAttack = useCallback(() => {
    if (cpuTimerRef.current) clearTimeout(cpuTimerRef.current);
    cpuTimerRef.current = setTimeout(
      () => {
        if (fightStateRef.current !== "playing") return;
        const attacks = ["punch", "kick"] as const;
        const atk = attacks[Math.floor(Math.random() * attacks.length)];
        setCpuAction(atk);
        const baseDmg =
          atk === "punch" ? 10 + Math.random() * 10 : 15 + Math.random() * 10;
        const blocked = isBlockingRef.current;
        const dmg = Math.floor(blocked ? baseDmg * 0.3 : baseDmg);
        const newHP = Math.max(0, playerHPRef.current - dmg);
        playerHPRef.current = newHP;
        setPlayerHP(newHP);
        setLog(
          blocked
            ? `CPU ${atk}s — blocked! (-${dmg} HP)`
            : `CPU ${atk}s you! (-${dmg} HP)`,
        );
        setTimeout(() => setCpuAction("idle"), 400);
        if (newHP <= 0) {
          endFight("cpu");
          return;
        }
        scheduleCpuAttack();
      },
      1200 + Math.random() * 800,
    );
  }, [endFight]);

  const doPlayerAction = useCallback(
    (action: "punch" | "kick" | "block") => {
      if (fightStateRef.current !== "playing") return;
      if (actionTimeoutRef.current) return; // debounce

      if (action === "block") {
        isBlockingRef.current = true;
        setPlayerAction("block");
        setLog("You raise your guard!");
        actionTimeoutRef.current = setTimeout(() => {
          isBlockingRef.current = false;
          setPlayerAction("idle");
          actionTimeoutRef.current = null;
        }, 700);
        return;
      }

      setPlayerAction(action);
      isBlockingRef.current = false;
      const baseDmg =
        action === "punch" ? 10 + Math.random() * 10 : 15 + Math.random() * 10;
      const dmg = Math.floor(baseDmg);
      const newHP = Math.max(0, cpuHPRef.current - dmg);
      cpuHPRef.current = newHP;
      setCpuHP(newHP);
      setLog(`You ${action}! CPU takes ${dmg} damage`);
      actionTimeoutRef.current = setTimeout(() => {
        setPlayerAction("idle");
        actionTimeoutRef.current = null;
      }, 400);
      if (newHP <= 0) {
        endFight("player");
      }
    },
    [endFight],
  );

  const startFight = useCallback(() => {
    if (cpuTimerRef.current) clearTimeout(cpuTimerRef.current);
    if (actionTimeoutRef.current) clearTimeout(actionTimeoutRef.current);
    fightStateRef.current = "playing";
    playerHPRef.current = 100;
    cpuHPRef.current = 100;
    isBlockingRef.current = false;
    setFightState("playing");
    setPlayerHP(100);
    setCpuHP(100);
    setPlayerAction("idle");
    setCpuAction("idle");
    setLog("Fight!");
    setCoinsEarned(0);
    setWinner(null);
    scheduleCpuAttack();
  }, [scheduleCpuAttack]);

  // Cleanup on unmount
  useEffect(() => {
    return () => {
      if (cpuTimerRef.current) clearTimeout(cpuTimerRef.current);
      if (actionTimeoutRef.current) clearTimeout(actionTimeoutRef.current);
    };
  }, []);

  // Draw canvas
  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    // Background
    ctx.fillStyle = "#1a1a2e";
    ctx.fillRect(0, 0, FW, FH);

    // Floor
    const grad = ctx.createLinearGradient(0, FH - 30, 0, FH);
    grad.addColorStop(0, "#2d2d3a");
    grad.addColorStop(1, "#1a1a2e");
    ctx.fillStyle = grad;
    ctx.fillRect(0, FH - 30, FW, 30);
    ctx.fillStyle = "#444";
    ctx.fillRect(0, FH - 30, FW, 2);

    // HP bars
    drawHPBar(ctx, 10, 14, 110, playerHP, 100, "YOU");
    drawHPBar(ctx, FW - 120, 14, 110, cpuHP, 100, "CPU");

    // VS text
    ctx.fillStyle = "#ff6a3d";
    ctx.font = "bold 14px sans-serif";
    ctx.textAlign = "center";
    ctx.fillText("VS", FW / 2, 22);

    // Fighters
    drawFighter(ctx, 80, FH - 30, "#00d2ff", false, playerAction);
    drawFighter(ctx, FW - 80, FH - 30, "#ff6a6a", true, cpuAction);

    // Overlay
    if (fightState === "idle") {
      ctx.fillStyle = "rgba(0,0,0,0.5)";
      ctx.fillRect(0, 0, FW, FH);
      ctx.fillStyle = "#fff";
      ctx.font = "bold 20px sans-serif";
      ctx.textAlign = "center";
      ctx.fillText("READY?", FW / 2, FH / 2);
    } else if (fightState === "over") {
      ctx.fillStyle = "rgba(0,0,0,0.65)";
      ctx.fillRect(0, 0, FW, FH);
      ctx.fillStyle = winner === "player" ? "#2ecc71" : "#e74c3c";
      ctx.font = "bold 26px sans-serif";
      ctx.textAlign = "center";
      ctx.fillText(
        winner === "player" ? "YOU WIN!" : "DEFEATED",
        FW / 2,
        FH / 2,
      );
    }
    ctx.textAlign = "left";
  }, [fightState, playerHP, cpuHP, playerAction, cpuAction, winner]);

  return (
    <div
      className="bg-card border border-card-border rounded-2xl p-5"
      data-ocid="games.fighting_panel"
    >
      <h3 className="font-bold text-lg text-foreground mb-1">
        🥊 Street Fighter
      </h3>
      <p className="text-muted-foreground text-sm mb-3">
        Beat the CPU to earn coins!
      </p>

      <div className="flex justify-center mb-2">
        <canvas
          ref={canvasRef}
          width={FW}
          height={FH}
          className="rounded-xl border border-border"
          style={{ maxWidth: "100%" }}
          data-ocid="games.fighting_canvas"
        />
      </div>

      {fightState === "playing" && log && (
        <p className="text-center text-xs text-muted-foreground mb-2">{log}</p>
      )}

      {fightState === "over" && (
        <motion.div
          initial={{ opacity: 0, y: 8 }}
          animate={{ opacity: 1, y: 0 }}
          className="text-center mb-3"
        >
          {submitting ? (
            <p className="text-xs text-muted-foreground flex items-center justify-center gap-1">
              <Loader2 className="w-3 h-3 animate-spin" /> Calculating coins...
            </p>
          ) : winner === "player" ? (
            <p
              className={`text-sm font-bold ${coinsEarned > 0 ? "text-green-400" : "text-muted-foreground"}`}
            >
              {coinsEarned > 0
                ? `🏆 Victory! +${coinsEarned} coins!`
                : "🏆 You won! (No coins this round)"}
            </p>
          ) : (
            <p className="text-sm text-red-400 font-bold">
              💀 Defeated! Try again.
            </p>
          )}
        </motion.div>
      )}

      {fightState !== "playing" ? (
        <Button
          onClick={startFight}
          disabled={isPending || submitting}
          className="w-full bg-primary text-primary-foreground font-bold mb-2"
          data-ocid="games.fighting_start_button"
        >
          {fightState === "over" ? "🔁 Fight Again" : "🥊 Start Fight"}
        </Button>
      ) : (
        <div className="flex gap-2">
          <button
            type="button"
            onClick={() => doPlayerAction("punch")}
            className="flex-1 py-3 bg-orange-500/20 border border-orange-500/40 rounded-xl text-sm font-bold text-orange-400 active:bg-orange-500/40 select-none"
            data-ocid="games.fighting_punch_button"
          >
            👊 Punch
          </button>
          <button
            type="button"
            onClick={() => doPlayerAction("kick")}
            className="flex-1 py-3 bg-red-500/20 border border-red-500/40 rounded-xl text-sm font-bold text-red-400 active:bg-red-500/40 select-none"
            data-ocid="games.fighting_kick_button"
          >
            🦵 Kick
          </button>
          <button
            type="button"
            onClick={() => doPlayerAction("block")}
            className="flex-1 py-3 bg-blue-500/20 border border-blue-500/40 rounded-xl text-sm font-bold text-blue-400 active:bg-blue-500/40 select-none"
            data-ocid="games.fighting_block_button"
          >
            🛡️ Block
          </button>
        </div>
      )}
    </div>
  );
}

// ─── Page ─────────────────────────────────────────────────────────────────────

export default function GamesPage() {
  return (
    <div className="px-4 py-5 space-y-5" data-ocid="games.page">
      <div>
        <h1 className="font-display font-bold text-2xl uppercase text-foreground mb-1">
          Mini Games
        </h1>
        <p className="text-muted-foreground text-sm">
          Play games to earn bonus coins
        </p>
      </div>
      <div className="flex items-center gap-2 bg-primary/10 border border-primary/30 rounded-xl px-3 py-2">
        <Coins className="w-4 h-4 text-coin" />
        <p className="text-xs text-muted-foreground">
          Each play earns coins — subject to daily limits
        </p>
      </div>
      <CoinFlipGame />
      <ScratchCardGame />
      <SpinWheelGame />
      <RacingGame />
      <FightingGame />
    </div>
  );
}
