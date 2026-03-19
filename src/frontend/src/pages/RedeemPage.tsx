import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Check, Coins, Copy, Gift, Loader2 } from "lucide-react";
import { motion } from "motion/react";
import { useState } from "react";
import { toast } from "sonner";
import { useGetProfile, useRedeemTier } from "../hooks/useQueries";

const REWARD_TIERS = [
  {
    name: "Google Play ₹5",
    displayName: "Google Play",
    amount: "₹5",
    coins: 85,
    image: "/assets/generated/google-play-card.dim_300x200.png",
    color: "from-green-600/20 to-green-800/10",
    borderColor: "border-green-500/30",
    description: "₹5 Google Play Gift Code",
    category: "google",
  },
  {
    name: "Google Play ₹50",
    displayName: "Google Play",
    amount: "₹50",
    coins: 500,
    image: "/assets/generated/google-play-card.dim_300x200.png",
    color: "from-blue-600/20 to-blue-800/10",
    borderColor: "border-blue-500/30",
    description: "₹50 Google Play Gift Code",
    category: "google",
  },
  {
    name: "Google Play ₹260",
    displayName: "Google Play",
    amount: "₹260",
    coins: 2600,
    image: "/assets/generated/google-play-card.dim_300x200.png",
    color: "from-purple-600/20 to-purple-800/10",
    borderColor: "border-purple-500/30",
    description: "₹260 Google Play Gift Code",
    category: "google",
  },
  {
    name: "Free Fire 500 Diamonds",
    displayName: "Free Fire",
    amount: "500 💎",
    coins: 5000,
    image: "/assets/generated/freefire-diamonds.dim_300x200.png",
    color: "from-orange-600/20 to-red-800/10",
    borderColor: "border-orange-500/30",
    description: "500 Free Fire Diamonds",
    category: "freefire",
  },
];

export default function RedeemPage() {
  const { data: profile } = useGetProfile();
  const { mutateAsync: redeemTier, isPending } = useRedeemTier();
  const [redeemingTier, setRedeemingTier] = useState<string | null>(null);
  const [codeModal, setCodeModal] = useState<{
    tier: (typeof REWARD_TIERS)[0];
    code: string;
  } | null>(null);
  const [copied, setCopied] = useState(false);

  const coins = profile ? Number(profile.coins) : 0;

  const handleRedeem = async (tier: (typeof REWARD_TIERS)[0]) => {
    if (coins < tier.coins) {
      toast.error(`You need ${tier.coins - coins} more coins to redeem this!`);
      return;
    }
    setRedeemingTier(tier.name);
    try {
      const code = await redeemTier(tier.name);
      setCodeModal({ tier, code });
      toast.success("Code redeemed successfully! 🎉");
    } catch (e: any) {
      toast.error(e?.message || "Redemption failed. Try again.");
    } finally {
      setRedeemingTier(null);
    }
  };

  const handleCopy = () => {
    if (codeModal?.code) {
      navigator.clipboard.writeText(codeModal.code);
      setCopied(true);
      toast.success("Code copied!");
      setTimeout(() => setCopied(false), 2000);
    }
  };

  return (
    <div className="px-4 py-5" data-ocid="redeem.page">
      <h1 className="font-display font-bold text-2xl uppercase text-foreground mb-1">
        Redeem Loot
      </h1>
      <p className="text-muted-foreground text-sm mb-1">
        Exchange coins for real rewards
      </p>

      <div className="flex items-center gap-2 bg-card border border-card-border rounded-xl px-3 py-2.5 mb-5">
        <Coins className="w-5 h-5 text-coin" />
        <span className="text-foreground font-bold">
          {coins.toLocaleString()} coins available
        </span>
      </div>

      <div className="space-y-4" data-ocid="redeem.list">
        {REWARD_TIERS.map((tier, i) => {
          const canAfford = coins >= tier.coins;
          const isRedeeming = redeemingTier === tier.name;

          return (
            <motion.div
              key={tier.name}
              initial={{ opacity: 0, y: 15 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: i * 0.08 }}
              className={`bg-gradient-to-br ${tier.color} border ${tier.borderColor} rounded-2xl overflow-hidden`}
              data-ocid={`redeem.item.${i + 1}`}
            >
              <div className="flex gap-3 p-4">
                <img
                  src={tier.image}
                  alt={tier.displayName}
                  className="w-20 h-14 object-cover rounded-lg flex-shrink-0"
                />
                <div className="flex-1 min-w-0">
                  <p className="font-bold text-sm text-foreground">
                    {tier.description}
                  </p>
                  <div className="flex items-center gap-1 mt-1">
                    <Coins className="w-3.5 h-3.5 text-coin" />
                    <span className="text-coin font-bold text-sm">
                      {tier.coins.toLocaleString()} coins
                    </span>
                  </div>
                  {!canAfford && (
                    <p className="text-xs text-muted-foreground mt-0.5">
                      Need {(tier.coins - coins).toLocaleString()} more coins
                    </p>
                  )}
                </div>
              </div>
              <div className="px-4 pb-4">
                <Button
                  onClick={() => handleRedeem(tier)}
                  disabled={!canAfford || isPending}
                  className={`w-full font-bold h-10 ${
                    canAfford
                      ? "bg-primary text-primary-foreground hover:bg-primary/90"
                      : "bg-secondary text-muted-foreground cursor-not-allowed"
                  }`}
                  data-ocid={`redeem.redeem_button.${i + 1}`}
                >
                  {isRedeeming ? (
                    <>
                      <Loader2 className="mr-2 w-4 h-4 animate-spin" />{" "}
                      Redeeming...
                    </>
                  ) : canAfford ? (
                    <>
                      <Gift className="mr-2 w-4 h-4" /> Redeem Now
                    </>
                  ) : (
                    `Earn ${(tier.coins - coins).toLocaleString()} more coins`
                  )}
                </Button>
              </div>
            </motion.div>
          );
        })}
      </div>

      {/* Code Modal */}
      <Dialog
        open={!!codeModal}
        onOpenChange={(open) => !open && setCodeModal(null)}
      >
        <DialogContent
          className="bg-card border border-card-border max-w-sm mx-auto"
          data-ocid="redeem.dialog"
        >
          <DialogHeader>
            <DialogTitle className="text-foreground flex items-center gap-2">
              <Gift className="w-5 h-5 text-primary" />
              Your Reward Code!
            </DialogTitle>
            <DialogDescription className="text-muted-foreground">
              {codeModal?.tier.description} — Copy and use this code
            </DialogDescription>
          </DialogHeader>

          <div className="space-y-4">
            <div className="bg-secondary rounded-xl p-4 text-center">
              <p
                className="font-mono font-bold text-xl text-primary tracking-widest break-all"
                data-ocid="redeem.code_display"
              >
                {codeModal?.code}
              </p>
            </div>

            <div
              className={`p-3 rounded-xl text-xs ${
                codeModal?.tier.category === "google"
                  ? "bg-green-500/10 border border-green-500/20 text-green-400"
                  : "bg-orange-500/10 border border-orange-500/20 text-orange-400"
              }`}
            >
              {codeModal?.tier.category === "google" ? (
                <>
                  📱 <strong>How to use:</strong> Open Google Play Store → Menu
                  → Redeem → Enter this code
                </>
              ) : (
                <>
                  🎮 <strong>How to use:</strong> Open Free Fire → Diamonds
                  Store → Use Redeem Code → Enter this code
                </>
              )}
            </div>

            <Button
              onClick={handleCopy}
              className="w-full bg-primary text-primary-foreground hover:bg-primary/90 font-bold"
              data-ocid="redeem.copy_button"
            >
              {copied ? (
                <>
                  <Check className="mr-2 w-4 h-4" /> Copied!
                </>
              ) : (
                <>
                  <Copy className="mr-2 w-4 h-4" /> Copy Code
                </>
              )}
            </Button>

            <Button
              variant="outline"
              className="w-full border-border text-foreground"
              onClick={() => setCodeModal(null)}
              data-ocid="redeem.close_button"
            >
              Close
            </Button>
          </div>
        </DialogContent>
      </Dialog>
    </div>
  );
}
