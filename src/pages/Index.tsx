import { Link } from "react-router-dom";
import { Header } from "@/components/Header";
import { Footer } from "@/components/Footer";
import { Button } from "@/components/ui/button";
import {
  Shield,
  Zap,
  Eye,
  BarChart3,
  ArrowRight,
  MessageSquare,
  Image,
  Lock,
  Brain,
  Cloud,
  Database,
  Cpu,
  Sparkles,
} from "lucide-react";

const features = [
  {
    icon: MessageSquare,
    title: "Text Analysis",
    description:
      "Advanced RoBERTa NLP model detects toxicity, hate speech, harassment, and threats in real-time with contextual understanding.",
  },
  {
    icon: Image,
    title: "Image Safety",
    description:
      "AWS Rekognition identifies explicit content, violence, and policy violations automatically with high confidence.",
  },
  {
    icon: Zap,
    title: "Lightning Fast",
    description:
      "Process content in milliseconds with optimized inference pipeline and intelligent caching.",
  },
  {
    icon: BarChart3,
    title: "Live Dashboard",
    description:
      "Real-time analytics dashboard powered by DynamoDB showing moderation decisions and trends.",
  },
  {
    icon: Lock,
    title: "Enterprise Security",
    description:
      "End-to-end encryption with secure AWS infrastructure and data privacy controls.",
  },
  {
    icon: Eye,
    title: "Contextual AI",
    description:
      "Understands sarcasm, negation, and intensifiers — not just keywords. Fewer false positives.",
  },
];

const stats = [
  { value: "99.7%", label: "Accuracy Rate" },
  { value: "<100ms", label: "Avg. Latency" },
  { value: "6", label: "Toxicity Classes" },
  { value: "24/7", label: "Always On" },
];

const techStack = [
  { icon: Brain, label: "RoBERTa Model", desc: "Fine-tuned transformer" },
  { icon: Cloud, label: "AWS Rekognition", desc: "Image moderation" },
  { icon: Database, label: "DynamoDB", desc: "Results storage" },
  { icon: Cpu, label: "EC2 GPU", desc: "Model inference" },
];

export default function Index() {
  return (
    <div className="flex min-h-screen flex-col bg-background">
      <Header />

      {/* Hero Section */}
      <section className="relative overflow-hidden">
        {/* Animated background orbs */}
        <div className="absolute inset-0 bg-gradient-hero" />
        <div className="orb orb-primary" style={{ width: '400px', height: '400px', top: '-10%', right: '-5%' }} />
        <div className="orb orb-secondary" style={{ width: '350px', height: '350px', bottom: '-5%', left: '-8%' }} />
        <div className="orb orb-accent" style={{ width: '250px', height: '250px', top: '40%', left: '60%' }} />

        {/* Subtle grid pattern */}
        <div className="absolute inset-0 opacity-[0.015]" style={{ backgroundImage: 'radial-gradient(circle, hsl(245 58% 56%) 1px, transparent 1px)', backgroundSize: '32px 32px' }} />

        <div className="container relative mx-auto px-4 py-24 md:py-36">
          <div className="mx-auto max-w-4xl text-center">
            <div className="animate-fade-up mb-6 inline-flex items-center gap-2 rounded-full border border-primary/20 bg-white/60 px-4 py-2 text-sm font-medium text-foreground backdrop-blur-sm shadow-soft">
              <Sparkles className="h-4 w-4 text-primary" />
              <span>Powered by RoBERTa + AWS Cloud</span>
            </div>

            <h1
              className="animate-fade-up mb-6 text-4xl font-extrabold tracking-tight text-foreground md:text-6xl lg:text-7xl"
              style={{ animationDelay: "0.1s" }}
            >
              Intelligent{" "}
              <span className="text-gradient-accent">
                Content Moderation
              </span>{" "}
              with AI
            </h1>

            <p
              className="animate-fade-up mx-auto mb-10 max-w-2xl text-lg leading-relaxed text-muted-foreground md:text-xl"
              style={{ animationDelay: "0.2s" }}
            >
              Protect your platform with deep learning-powered Trust & Safety.
              Detect toxicity, hate speech, and unsafe content in milliseconds
              with contextual understanding.
            </p>

            <div
              className="animate-fade-up flex flex-col items-center justify-center gap-4 sm:flex-row"
              style={{ animationDelay: "0.3s" }}
            >
              <Link to="/upload">
                <Button
                  size="lg"
                  className="group bg-gradient-primary text-lg text-white shadow-glow-primary transition-all duration-300 hover:shadow-lg hover:brightness-110"
                >
                  Start Moderating
                  <ArrowRight className="ml-2 h-5 w-5 transition-transform duration-300 group-hover:translate-x-1" />
                </Button>
              </Link>
              <Link to="/dashboard">
                <Button
                  size="lg"
                  variant="outline"
                  className="border-border/60 bg-white/60 text-lg font-semibold backdrop-blur-sm transition-all duration-300 hover:bg-white hover:shadow-elevated"
                >
                  View Dashboard
                </Button>
              </Link>
            </div>
          </div>
        </div>

        {/* Wave Divider */}
        <div className="absolute bottom-0 left-0 right-0">
          <svg viewBox="0 0 1440 100" fill="none" xmlns="http://www.w3.org/2000/svg" className="w-full">
            <path
              d="M0 100L48 90C96 80 192 60 288 50C384 40 480 40 576 45C672 50 768 60 864 65C960 70 1056 70 1152 65C1248 60 1344 50 1392 45L1440 40V100H1392C1344 100 1248 100 1152 100C1056 100 960 100 864 100C768 100 672 100 576 100C480 100 384 100 288 100C192 100 96 100 48 100H0Z"
              className="fill-background"
            />
          </svg>
        </div>
      </section>

      {/* Stats Section */}
      <section className="border-b border-border/50 bg-background py-14">
        <div className="container mx-auto px-4">
          <div className="grid grid-cols-2 gap-8 md:grid-cols-4">
            {stats.map((stat, i) => (
              <div
                key={stat.label}
                className="animate-fade-up text-center"
                style={{ animationDelay: `${0.1 * i}s` }}
              >
                <p className="text-3xl font-extrabold text-gradient-accent md:text-4xl">
                  {stat.value}
                </p>
                <p className="mt-1.5 text-sm font-medium text-muted-foreground">
                  {stat.label}
                </p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Features Section */}
      <section className="bg-background py-24 md:py-32">
        <div className="container mx-auto px-4">
          <div className="mx-auto mb-16 max-w-2xl text-center">
            <h2 className="mb-4 text-3xl font-bold md:text-4xl">
              Enterprise-Grade{" "}
              <span className="text-gradient">Moderation</span>
            </h2>
            <p className="text-lg leading-relaxed text-muted-foreground">
              Everything you need to keep your platform safe and compliant,
              powered by state-of-the-art AI.
            </p>
          </div>

          <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
            {features.map((feature, index) => (
              <div
                key={feature.title}
                className="animate-fade-up group relative overflow-hidden rounded-2xl border border-border/50 bg-white p-7 shadow-card transition-all duration-300 hover-lift"
                style={{ animationDelay: `${index * 0.08}s` }}
              >
                {/* Subtle gradient on hover */}
                <div className="absolute inset-0 bg-gradient-to-br from-primary/[0.03] to-secondary/[0.03] opacity-0 transition-opacity duration-300 group-hover:opacity-100" />

                <div className="relative">
                  <div className="mb-5 inline-flex rounded-2xl bg-gradient-primary p-3 shadow-glow-primary transition-transform duration-300 group-hover:scale-110">
                    <feature.icon className="h-6 w-6 text-white" />
                  </div>
                  <h3 className="mb-2 text-lg font-semibold text-foreground">
                    {feature.title}
                  </h3>
                  <p className="leading-relaxed text-muted-foreground">
                    {feature.description}
                  </p>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* How It Works */}
      <section className="relative overflow-hidden bg-muted/30 py-24 md:py-32">
        <div className="orb orb-primary" style={{ width: '200px', height: '200px', top: '20%', right: '10%', opacity: '0.15' }} />

        <div className="container relative mx-auto px-4">
          <div className="mx-auto mb-16 max-w-2xl text-center">
            <h2 className="mb-4 text-3xl font-bold md:text-4xl">
              How It <span className="text-gradient">Works</span>
            </h2>
            <p className="text-lg text-muted-foreground">
              Simple integration, powerful protection.
            </p>
          </div>

          <div className="grid gap-8 md:grid-cols-3">
            {[
              {
                step: "01",
                title: "Submit Content",
                description:
                  "Send text, images, or both through our web interface or API for instant analysis.",
              },
              {
                step: "02",
                title: "AI Analysis",
                description:
                  "RoBERTa analyzes text for 6 toxicity classes while Rekognition checks image safety.",
              },
              {
                step: "03",
                title: "Get Results",
                description:
                  "Receive detailed scores and automated decisions stored in DynamoDB with full audit trail.",
              },
            ].map((item, i) => (
              <div
                key={item.step}
                className="animate-fade-up relative text-center"
                style={{ animationDelay: `${i * 0.15}s` }}
              >
                {/* Connector line */}
                {i < 2 && (
                  <div className="absolute left-[calc(50%+40px)] top-8 hidden h-0.5 w-[calc(100%-80px)] bg-gradient-to-r from-primary/30 to-secondary/30 md:block" />
                )}

                <div className="mx-auto mb-6 inline-flex h-16 w-16 items-center justify-center rounded-2xl bg-gradient-primary text-2xl font-bold text-white shadow-glow-primary">
                  {item.step}
                </div>
                <h3 className="mb-3 text-xl font-semibold text-foreground">
                  {item.title}
                </h3>
                <p className="leading-relaxed text-muted-foreground">
                  {item.description}
                </p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Tech Stack Section */}
      <section className="bg-background py-24">
        <div className="container mx-auto px-4">
          <div className="mx-auto mb-14 max-w-2xl text-center">
            <h2 className="mb-4 text-3xl font-bold md:text-4xl">
              Built on <span className="text-gradient-accent">AWS Cloud</span>
            </h2>
            <p className="text-lg text-muted-foreground">
              Production-grade architecture with industry-leading AI services.
            </p>
          </div>

          <div className="mx-auto grid max-w-3xl gap-4 sm:grid-cols-2 md:grid-cols-4">
            {techStack.map((tech, i) => (
              <div
                key={tech.label}
                className="animate-fade-up group flex flex-col items-center rounded-2xl border border-border/50 bg-white p-6 text-center shadow-card transition-all duration-300 hover-lift"
                style={{ animationDelay: `${i * 0.1}s` }}
              >
                <div className="mb-3 rounded-xl bg-primary/10 p-3 transition-all duration-300 group-hover:bg-gradient-primary group-hover:text-white group-hover:shadow-glow-primary">
                  <tech.icon className="h-6 w-6 text-primary group-hover:text-white" />
                </div>
                <p className="text-sm font-semibold text-foreground">
                  {tech.label}
                </p>
                <p className="mt-1 text-xs text-muted-foreground">
                  {tech.desc}
                </p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* CTA Section */}
      <section className="relative overflow-hidden py-24">
        <div className="absolute inset-0 bg-gradient-hero" />
        <div className="orb orb-primary" style={{ width: '300px', height: '300px', top: '-20%', left: '10%' }} />
        <div className="orb orb-secondary" style={{ width: '250px', height: '250px', bottom: '-15%', right: '5%' }} />

        <div className="container relative mx-auto px-4 text-center">
          <div className="mx-auto max-w-2xl">
            <div className="mx-auto mb-6 inline-flex h-16 w-16 items-center justify-center rounded-2xl bg-gradient-primary shadow-glow-primary">
              <Shield className="h-8 w-8 text-white" />
            </div>
            <h2 className="mb-4 text-3xl font-bold text-foreground md:text-4xl">
              Ready to Protect Your Platform?
            </h2>
            <p className="mb-8 text-lg leading-relaxed text-muted-foreground">
              Start moderating content in minutes with our AI-powered system.
            </p>
            <div className="flex flex-col items-center justify-center gap-4 sm:flex-row">
              <Link to="/upload">
                <Button
                  size="lg"
                  className="group bg-gradient-primary text-lg text-white shadow-glow-primary transition-all duration-300 hover:shadow-lg hover:brightness-110"
                >
                  Try It Now
                  <ArrowRight className="ml-2 h-5 w-5 transition-transform duration-300 group-hover:translate-x-1" />
                </Button>
              </Link>
              <Link to="/dashboard">
                <Button
                  size="lg"
                  variant="outline"
                  className="border-border/60 bg-white/60 text-lg font-semibold backdrop-blur-sm transition-all duration-300 hover:bg-white"
                >
                  View Dashboard
                </Button>
              </Link>
            </div>
          </div>
        </div>
      </section>

      <Footer />
    </div>
  );
}
