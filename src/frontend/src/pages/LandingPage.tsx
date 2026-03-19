import { Button } from "@/components/ui/button";
import { Link } from "@tanstack/react-router";
import {
  CheckCircle,
  ChevronRight,
  Coins,
  Gamepad2,
  Gift,
  Star,
  Zap,
} from "lucide-react";
import { motion } from "motion/react";

const testimonials = [
  {
    name: "Arjun K.",
    text: "Got my Free Fire diamonds in minutes! Amazing app.",
    stars: 5,
  },
  {
    name: "Priya S.",
    text: "Earned ₹260 Google Play in just 2 days of tasks!",
    stars: 5,
  },
  {
    name: "Rahul M.",
    text: "Best reward app I've used. Games are super fun too!",
    stars: 4,
  },
];

const howItWorks = [
  {
    step: 1,
    title: "Complete Tasks",
    desc: "Download apps, play games, and complete sponsor tasks to earn coins.",
    icon: CheckCircle,
  },
  {
    step: 2,
    title: "Accumulate Coins",
    desc: "Stack up your coins by completing daily tasks and mini games.",
    icon: Coins,
  },
  {
    step: 3,
    title: "Redeem Rewards",
    desc: "Exchange your coins for real Google Play codes or Free Fire diamonds.",
    icon: Gift,
  },
];

const rewards = [
  {
    name: "Google Play",
    amount: "₹5",
    coins: 85,
    color: "from-green-600/20 to-green-800/10",
  },
  {
    name: "Google Play",
    amount: "₹50",
    coins: 500,
    color: "from-blue-600/20 to-blue-800/10",
  },
  {
    name: "Google Play",
    amount: "₹260",
    coins: 2600,
    color: "from-purple-600/20 to-purple-800/10",
  },
  {
    name: "Free Fire",
    amount: "500 💎",
    coins: 5000,
    color: "from-orange-600/20 to-red-800/10",
  },
];

export default function LandingPage() {
  return (
    <div className="min-h-screen bg-background text-foreground">
      {/* Nav */}
      <nav className="sticky top-0 z-50 bg-background/90 nav-blur border-b border-border">
        <div className="max-w-6xl mx-auto px-4 py-3 flex items-center justify-between">
          <div className="flex items-center gap-2">
            <img
              src="/assets/generated/gaming-loot-logo-transparent.dim_200x200.png"
              alt="Gaming Loot"
              className="w-8 h-8 object-contain"
            />
            <span className="font-display font-bold text-xl tracking-wider text-foreground">
              GAMING LOOT
            </span>
          </div>
          <div className="flex items-center gap-3">
            <Link to="/login">
              <Button
                variant="ghost"
                size="sm"
                className="text-muted-foreground hover:text-foreground"
                data-ocid="nav.login_link"
              >
                Login
              </Button>
            </Link>
            <Link to="/register">
              <Button
                size="sm"
                className="bg-primary text-primary-foreground hover:bg-primary/90 font-bold"
                data-ocid="nav.register_button"
              >
                Earn Now!
              </Button>
            </Link>
          </div>
        </div>
      </nav>

      {/* Hero */}
      <section className="relative overflow-hidden px-4 py-12 md:py-20">
        <div className="max-w-6xl mx-auto grid md:grid-cols-2 gap-8 items-center">
          <motion.div
            initial={{ opacity: 0, y: 30 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6 }}
          >
            <div className="inline-flex items-center gap-2 bg-primary/10 border border-primary/30 rounded-full px-3 py-1 mb-4">
              <Zap className="w-3.5 h-3.5 text-primary" />
              <span className="text-xs font-semibold text-primary">
                EARN REAL REWARDS
              </span>
            </div>
            <h1 className="font-display font-bold text-4xl md:text-6xl leading-tight mb-4 uppercase">
              <span className="text-foreground">Earn Coins.</span>
              <br />
              <span className="text-primary">Get Rewards.</span>
              <br />
              <span className="text-foreground">Play Games.</span>
            </h1>
            <p className="text-muted-foreground text-base mb-6 max-w-md">
              Complete tasks, play mini-games, and redeem real Google Play codes
              & Free Fire diamonds. Join 50,000+ gamers already earning!
            </p>
            <div className="flex gap-3">
              <Link to="/register">
                <Button
                  size="lg"
                  className="bg-primary text-primary-foreground hover:bg-primary/90 font-bold text-base px-6"
                  data-ocid="hero.register_button"
                >
                  Start Earning Free!
                </Button>
              </Link>
              <Link to="/login">
                <Button
                  size="lg"
                  variant="outline"
                  className="border-border text-foreground hover:bg-secondary"
                  data-ocid="hero.login_button"
                >
                  Login
                </Button>
              </Link>
            </div>
            <div className="flex items-center gap-6 mt-6">
              <div className="text-center">
                <p className="font-bold text-xl text-primary">50K+</p>
                <p className="text-xs text-muted-foreground">Active Users</p>
              </div>
              <div className="w-px h-8 bg-border" />
              <div className="text-center">
                <p className="font-bold text-xl text-primary">₹10L+</p>
                <p className="text-xs text-muted-foreground">Rewards Given</p>
              </div>
              <div className="w-px h-8 bg-border" />
              <div className="text-center">
                <p className="font-bold text-xl text-primary">100+</p>
                <p className="text-xs text-muted-foreground">Daily Tasks</p>
              </div>
            </div>
          </motion.div>
          <motion.div
            initial={{ opacity: 0, scale: 0.9 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ duration: 0.7, delay: 0.2 }}
            className="flex justify-center"
          >
            <div className="relative">
              <img
                src="/assets/generated/hero-phone-coins.dim_600x500.png"
                alt="Gaming Loot App"
                className="w-full max-w-xs md:max-w-sm object-contain orange-glow"
              />
            </div>
          </motion.div>
        </div>
      </section>

      {/* How It Works */}
      <section className="px-4 py-12 bg-card/30" id="how-it-works">
        <div className="max-w-6xl mx-auto">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            className="text-center mb-8"
          >
            <h2 className="font-display font-bold text-3xl uppercase text-foreground mb-2">
              How It Works
            </h2>
            <p className="text-muted-foreground">
              Simple steps to earn real rewards
            </p>
          </motion.div>
          <div className="grid md:grid-cols-3 gap-4">
            {howItWorks.map((item, i) => (
              <motion.div
                key={item.step}
                initial={{ opacity: 0, y: 20 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ delay: i * 0.1 }}
                className="bg-card border border-card-border rounded-xl p-5 card-glow"
              >
                <div className="flex items-center gap-3 mb-3">
                  <div className="w-8 h-8 rounded-full bg-primary/20 border border-primary/40 flex items-center justify-center">
                    <span className="text-primary font-bold text-sm">
                      {item.step}
                    </span>
                  </div>
                  <item.icon className="w-5 h-5 text-primary" />
                </div>
                <h3 className="font-bold text-foreground mb-1">{item.title}</h3>
                <p className="text-muted-foreground text-sm">{item.desc}</p>
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      {/* Rewards */}
      <section className="px-4 py-12" id="rewards">
        <div className="max-w-6xl mx-auto">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            className="text-center mb-8"
          >
            <h2 className="font-display font-bold text-3xl uppercase text-foreground mb-2">
              Redeem Your Loot
            </h2>
            <p className="text-muted-foreground">Real rewards, real value</p>
          </motion.div>
          <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
            {rewards.map((r, i) => (
              <motion.div
                key={r.name}
                initial={{ opacity: 0, scale: 0.95 }}
                whileInView={{ opacity: 1, scale: 1 }}
                viewport={{ once: true }}
                transition={{ delay: i * 0.1 }}
                className={`bg-gradient-to-br ${r.color} border border-card-border rounded-xl p-4 text-center`}
              >
                <p className="text-xs text-muted-foreground mb-1">{r.name}</p>
                <p className="font-display font-bold text-2xl text-foreground">
                  {r.amount}
                </p>
                <div className="flex items-center justify-center gap-1 mt-2">
                  <Coins className="w-3.5 h-3.5 text-coin" />
                  <span className="text-coin font-bold text-sm">
                    {r.coins.toLocaleString()}
                  </span>
                </div>
                <p className="text-xs text-muted-foreground mt-1">coins</p>
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      {/* Testimonials */}
      <section className="px-4 py-12 bg-card/30">
        <div className="max-w-6xl mx-auto">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            className="text-center mb-8"
          >
            <h2 className="font-display font-bold text-3xl uppercase text-foreground mb-2">
              What Players Say
            </h2>
          </motion.div>
          <div className="grid md:grid-cols-3 gap-4">
            {testimonials.map((t, i) => (
              <motion.div
                key={t.name}
                initial={{ opacity: 0, y: 20 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ delay: i * 0.1 }}
                className="bg-card border border-card-border rounded-xl p-4"
              >
                <div className="flex gap-0.5 mb-2">
                  {[...Array(t.stars)].map((_, j) => (
                    <Star
                      key={String(j)}
                      className="w-4 h-4 fill-coin text-coin"
                    />
                  ))}
                </div>
                <p className="text-foreground text-sm mb-3">"{t.text}"</p>
                <p className="text-muted-foreground text-xs font-medium">
                  — {t.name}
                </p>
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      {/* CTA */}
      <section className="px-4 py-12 text-center">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          className="max-w-lg mx-auto"
        >
          <h2 className="font-display font-bold text-3xl uppercase text-foreground mb-3">
            Ready to Earn?
          </h2>
          <p className="text-muted-foreground mb-6">
            Join thousands of players earning free rewards daily.
          </p>
          <Link to="/register">
            <Button
              size="lg"
              className="bg-primary text-primary-foreground hover:bg-primary/90 font-bold px-8 text-base"
              data-ocid="cta.register_button"
            >
              Create Free Account <ChevronRight className="ml-1 w-4 h-4" />
            </Button>
          </Link>
        </motion.div>
      </section>

      {/* Footer */}
      <footer className="border-t border-border px-4 py-6 text-center">
        <p className="text-muted-foreground text-xs">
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
      </footer>
    </div>
  );
}
