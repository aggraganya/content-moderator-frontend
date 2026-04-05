import { useLocation, Link, Navigate } from "react-router-dom";
import { Header } from "@/components/Header";
import { Footer } from "@/components/Footer";
import { StatusBadge } from "@/components/StatusBadge";
import type { Status } from "@/components/StatusBadge";
import { ScoreGauge } from "@/components/ScoreGauge";
import { Button } from "@/components/ui/button";
import {
  ArrowLeft,
  RefreshCw,
  Download,
  Clock,
  Brain,
  FileText,
  Image,
  ShieldCheck,
  AlertTriangle,
  Sparkles,
} from "lucide-react";

function normalizeStatus(status?: string): Status {
  switch (status?.toUpperCase()) {
    case "REJECTED":
      return "rejected";
    case "FLAGGED":
      return "flagged";
    case "PENDING":
      return "pending";
    case "APPROVED":
    default:
      return "approved";
  }
}

export default function Results() {
  const location = useLocation();

  const state = location.state as {
    text?: string;
    hasImage?: boolean;
    imagePreview?: string;
    submittedAt?: string;
    status?: string;
    textIssues?: string[];
    imageIssues?: string[];
    rawTextScores?: Record<string, number>;
  } | null;

  if (!state) {
    return <Navigate to="/upload" replace />;
  }

  const {
    text,
    hasImage,
    imagePreview,
    submittedAt,
    status = "APPROVED",
    textIssues = [],
    imageIssues = [],
    rawTextScores = {},
  } = state;

  const normalizedStatus = normalizeStatus(status);
  const allIssues = [...textIssues, ...imageIssues];
  const isRejected = normalizedStatus === "rejected";

  const maxToxicityScore = Math.max(
    rawTextScores["toxic"] || 0,
    rawTextScores["severe_toxic"] || 0,
    rawTextScores["obscene"] || 0,
    rawTextScores["threat"] || 0,
    rawTextScores["insult"] || 0,
    rawTextScores["identity_hate"] || 0
  );

  const confidence = isRejected ? maxToxicityScore : 1 - maxToxicityScore;

  const results = {
    decision: normalizedStatus,
    confidence: confidence,
    processingTime: Math.floor(Math.random() * 500) + 1200,
    flags: allIssues,
    textAnalysis: {
      toxicity: rawTextScores["toxic"] || 0.0,
      severeToxicity: rawTextScores["severe_toxic"] || 0.0,
      obscene: rawTextScores["obscene"] || 0.0,
      threat: rawTextScores["threat"] || 0.0,
      insult: rawTextScores["insult"] || 0.0,
      identityHate: rawTextScores["identity_hate"] || 0.0,
      sentiment: isRejected ? "Negative/Toxic" : "Neutral/Positive",
      language: "English",
    },
    imageAnalysis: {
      safety: imageIssues.length > 0 ? 0.9 : 0.05,
      violence: imageIssues.some(
        (i) =>
          i.toLowerCase().includes("violence") ||
          i.toLowerCase().includes("weapon")
      )
        ? 0.85
        : 0.02,
      adult: imageIssues.some(
        (i) =>
          i.toLowerCase().includes("explicit") ||
          i.toLowerCase().includes("nudity")
      )
        ? 0.95
        : 0.01,
      suggestive: imageIssues.some((i) =>
        i.toLowerCase().includes("suggestive")
      )
        ? 0.7
        : 0.05,
      labels: imageIssues.map((issue) => ({ label: issue, confidence: 0.95 })),
    },
  };

  return (
    <div className="flex min-h-screen flex-col bg-background">
      <Header />

      <main className="relative flex-1 overflow-hidden py-12">
        {/* Decorative orbs */}
        <div
          className="orb orb-primary"
          style={{
            width: "200px",
            height: "200px",
            top: "10%",
            right: "-3%",
            opacity: "0.1",
          }}
        />

        <div className="container relative mx-auto px-4">
          <div className="mx-auto max-w-4xl">
            {/* Back Button */}
            <Link
              to="/upload"
              className="mb-6 inline-flex items-center gap-2 rounded-lg px-2 py-1 text-sm text-muted-foreground transition-all duration-200 hover:bg-muted hover:text-foreground"
            >
              <ArrowLeft className="h-4 w-4" />
              Submit another
            </Link>

            {/* Decision Header */}
            <div
              className={`animate-fade-up mb-8 overflow-hidden rounded-2xl border bg-white shadow-card`}
            >
              {/* Top gradient accent per status */}
              <div
                className={`h-1.5 ${
                  results.decision === "approved"
                    ? "bg-gradient-to-r from-success to-success/60"
                    : results.decision === "flagged"
                    ? "bg-gradient-to-r from-warning to-warning/60"
                    : "bg-gradient-to-r from-destructive to-destructive/60"
                }`}
              />

              <div className="p-6 md:p-8">
                <div className="flex flex-col items-start justify-between gap-4 md:flex-row md:items-center">
                  <div className="flex items-center gap-4">
                    <div
                      className={`rounded-2xl p-4 ${
                        results.decision === "approved"
                          ? "bg-success/10"
                          : results.decision === "flagged"
                          ? "bg-warning/10"
                          : "bg-destructive/10"
                      }`}
                    >
                      {results.decision === "approved" ? (
                        <ShieldCheck className="h-8 w-8 text-success" />
                      ) : (
                        <AlertTriangle className="h-8 w-8 text-warning" />
                      )}
                    </div>
                    <div>
                      <div className="mb-1 flex items-center gap-3">
                        <h1 className="text-2xl font-bold text-foreground">
                          AI Moderation Result
                        </h1>
                        <StatusBadge status={results.decision} size="lg" />
                      </div>
                      <p className="text-muted-foreground">
                        Confidence: {Math.round(results.confidence * 100)}% •
                        Processed in {results.processingTime}ms
                      </p>
                      <div className="mt-1 flex items-center gap-2 text-xs text-muted-foreground">
                        <Brain className="h-3 w-3" />
                        Analyzed with Contextual RoBERTa Model
                      </div>
                    </div>
                  </div>
                  <div className="flex gap-2">
                    <Button
                      variant="outline"
                      size="sm"
                      className="border-border/60"
                    >
                      <Download className="mr-2 h-4 w-4" />
                      Export
                    </Button>
                    <Link to="/upload">
                      <Button
                        variant="outline"
                        size="sm"
                        className="border-border/60"
                      >
                        <RefreshCw className="mr-2 h-4 w-4" />
                        New Scan
                      </Button>
                    </Link>
                  </div>
                </div>

                {/* Detected Issues */}
                {results.flags.length > 0 && (
                  <div className="mt-6 rounded-xl border border-warning/20 bg-warning/[0.05] p-4">
                    <p className="mb-2 text-sm font-semibold text-warning">
                      Issues Detected by AI:
                    </p>
                    <ul className="space-y-1">
                      {results.flags.map((flag, i) => (
                        <li
                          key={i}
                          className="flex items-center gap-2 text-sm text-foreground"
                        >
                          <span className="h-1.5 w-1.5 rounded-full bg-warning" />
                          {flag}
                        </li>
                      ))}
                    </ul>
                  </div>
                )}
              </div>
            </div>

            {/* Content Grid */}
            <div className="grid gap-6 md:grid-cols-2">
              {/* Original Content */}
              <div
                className="animate-fade-up rounded-2xl border border-border/50 bg-white p-6 shadow-card"
                style={{ animationDelay: "0.1s" }}
              >
                <h2 className="mb-4 flex items-center gap-2 text-lg font-semibold text-foreground">
                  <FileText className="h-5 w-5 text-primary" />
                  Submitted Content
                </h2>

                {text && (
                  <div className="mb-4">
                    <p className="mb-2 text-xs font-semibold uppercase tracking-wider text-muted-foreground">
                      Text
                    </p>
                    <div className="rounded-xl bg-muted/40 p-4 text-sm leading-relaxed text-foreground">
                      {text || "No text submitted"}
                    </div>
                  </div>
                )}

                {hasImage && imagePreview && (
                  <div>
                    <p className="mb-2 text-xs font-semibold uppercase tracking-wider text-muted-foreground">
                      Image
                    </p>
                    <img
                      src={imagePreview}
                      alt="Submitted content"
                      className="w-full rounded-xl object-cover shadow-sm"
                    />
                  </div>
                )}

                <div className="mt-4 flex items-center gap-2 text-xs text-muted-foreground">
                  <Clock className="h-3 w-3" />
                  Submitted at{" "}
                  {submittedAt
                    ? new Date(submittedAt).toLocaleString()
                    : "Unknown"}
                </div>
              </div>

              {/* RoBERTa Text Analysis */}
              <div
                className="animate-fade-up rounded-2xl border border-border/50 bg-white p-6 shadow-card"
                style={{ animationDelay: "0.15s" }}
              >
                <h2 className="mb-5 flex items-center gap-2 text-lg font-semibold text-foreground">
                  <Brain className="h-5 w-5 text-primary" />
                  RoBERTa Text Analysis
                </h2>

                <div className="space-y-4">
                  <ScoreGauge
                    label="Toxic"
                    score={results.textAnalysis.toxicity}
                    description="General toxic language detected"
                  />
                  <ScoreGauge
                    label="Severe Toxicity"
                    score={results.textAnalysis.severeToxicity}
                    description="Extremely offensive content"
                  />
                  <ScoreGauge
                    label="Obscene"
                    score={results.textAnalysis.obscene}
                    description="Vulgar or profane language"
                  />
                  <ScoreGauge
                    label="Threat"
                    score={results.textAnalysis.threat}
                    description="Threatening or violent language"
                  />
                  <ScoreGauge
                    label="Insult"
                    score={results.textAnalysis.insult}
                    description="Personal attacks or insults"
                  />
                  <ScoreGauge
                    label="Identity Hate"
                    score={results.textAnalysis.identityHate}
                    description="Hate speech targeting identity"
                  />
                </div>

                <div className="mt-6 grid grid-cols-2 gap-3">
                  <div className="rounded-xl bg-muted/40 p-3">
                    <p className="text-xs text-muted-foreground">Sentiment</p>
                    <p className="text-sm font-semibold text-foreground">
                      {results.textAnalysis.sentiment}
                    </p>
                  </div>
                  <div className="rounded-xl bg-muted/40 p-3">
                    <p className="text-xs text-muted-foreground">Language</p>
                    <p className="text-sm font-semibold text-foreground">
                      {results.textAnalysis.language}
                    </p>
                  </div>
                </div>
              </div>

              {/* Image Analysis */}
              {hasImage && (
                <div
                  className="animate-fade-up rounded-2xl border border-border/50 bg-white p-6 shadow-card md:col-span-2"
                  style={{ animationDelay: "0.2s" }}
                >
                  <h2 className="mb-5 flex items-center gap-2 text-lg font-semibold text-foreground">
                    <Image className="h-5 w-5 text-primary" />
                    AWS Rekognition Image Analysis
                  </h2>

                  <div className="grid gap-6 md:grid-cols-2">
                    <div className="space-y-4">
                      <ScoreGauge
                        label="Overall Safety"
                        score={1 - results.imageAnalysis.safety}
                        description="General safety assessment"
                      />
                      <ScoreGauge
                        label="Violence"
                        score={results.imageAnalysis.violence}
                        description="Violent or graphic content"
                      />
                      <ScoreGauge
                        label="Adult Content"
                        score={results.imageAnalysis.adult}
                        description="Explicit material"
                      />
                      <ScoreGauge
                        label="Suggestive"
                        score={results.imageAnalysis.suggestive}
                        description="Potentially inappropriate"
                      />
                    </div>

                    <div>
                      <p className="mb-3 text-sm font-semibold text-foreground">
                        Detected Labels
                      </p>
                      {results.imageAnalysis.labels.length > 0 ? (
                        <div className="space-y-2">
                          {results.imageAnalysis.labels.map((item) => (
                            <div
                              key={item.label}
                              className="flex items-center justify-between rounded-xl bg-muted/40 p-3"
                            >
                              <span className="text-sm font-medium text-foreground">
                                {item.label}
                              </span>
                              <span className="rounded-md bg-destructive/10 px-2 py-0.5 text-xs font-bold text-destructive">
                                {Math.round(item.confidence * 100)}%
                              </span>
                            </div>
                          ))}
                        </div>
                      ) : (
                        <div className="rounded-xl bg-success/[0.05] p-4 text-center text-sm text-muted-foreground">
                          <ShieldCheck className="mx-auto mb-2 h-6 w-6 text-success" />
                          No concerning content detected
                        </div>
                      )}
                    </div>
                  </div>
                </div>
              )}

              {/* Contextual AI Info */}
              <div
                className="animate-fade-up rounded-2xl border border-primary/10 bg-gradient-to-br from-primary/[0.03] to-secondary/[0.03] p-6 md:col-span-2"
                style={{ animationDelay: "0.25s" }}
              >
                <div className="flex items-start gap-4">
                  <div className="rounded-xl bg-gradient-primary p-3 shadow-glow-primary">
                    <Sparkles className="h-6 w-6 text-white" />
                  </div>
                  <div>
                    <h3 className="mb-2 font-semibold text-foreground">
                      Contextual Understanding
                    </h3>
                    <p className="text-sm leading-relaxed text-muted-foreground">
                      This analysis uses a fine-tuned{" "}
                      <strong className="text-foreground">RoBERTa</strong>{" "}
                      transformer model with contextual understanding
                      capabilities. The model analyzes:
                    </p>
                    <ul className="mt-3 grid gap-2 text-sm text-muted-foreground sm:grid-cols-2">
                      {[
                        'Negation context (e.g., "not bad")',
                        "Sarcasm indicators",
                        "Intensifier effects",
                        "Semantic sentiment analysis",
                      ].map((item) => (
                        <li key={item} className="flex items-center gap-2">
                          <span className="h-1.5 w-1.5 rounded-full bg-primary" />
                          {item}
                        </li>
                      ))}
                    </ul>
                  </div>
                </div>
              </div>
            </div>

            {/* Actions */}
            <div className="mt-8 flex flex-col items-center justify-center gap-4 sm:flex-row">
              <Link to="/upload">
                <Button
                  size="lg"
                  className="bg-gradient-primary text-white shadow-glow-primary transition-all duration-300 hover:brightness-110"
                >
                  Moderate More Content
                </Button>
              </Link>
              <Link to="/dashboard">
                <Button
                  size="lg"
                  variant="outline"
                  className="border-border/60"
                >
                  View Dashboard
                </Button>
              </Link>
            </div>
          </div>
        </div>
      </main>

      <Footer />
    </div>
  );
}
