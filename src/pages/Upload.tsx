import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { Header } from "@/components/Header";
import { Footer } from "@/components/Footer";
import { ImageUploader } from "@/components/ImageUploader";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import { Shield, Send, Loader2, Info, Sparkles, Brain } from "lucide-react";

export default function Upload() {
  const navigate = useNavigate();
  const [text, setText] = useState("");
  const [image, setImage] = useState<File | null>(null);
  const [imagePreview, setImagePreview] = useState<string | null>(null);
  const [isLoading, setIsLoading] = useState(false);

  const handleImageSelect = (file: File | null) => {
    setImage(file);
    if (file) {
      const reader = new FileReader();
      reader.onloadend = () => {
        setImagePreview(reader.result as string);
      };
      reader.readAsDataURL(file);
    } else {
      setImagePreview(null);
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!text.trim() && !image) return;
    setIsLoading(true);

    try {
      const postId = `post-${Date.now()}`;
      const EC2_BASE_URL = "http://100.49.166.197:8000";
      const API_GATEWAY_URL =
        "https://9232z2eyb8.execute-api.us-east-1.amazonaws.com/dev/moderate";

      let imageBucket = "";
      let imageKey = "";

      if (image) {
        const cleanFileName = image.name.replace(/[^a-zA-Z0-9.]/g, "_");
        const urlRes = await fetch(
          `${EC2_BASE_URL}/get-upload-url?post_id=${postId}&filename=${cleanFileName}&file_type=${image.type}`
        );
        if (!urlRes.ok) throw new Error("Failed to get upload URL from server.");
        const { upload_url, bucket, key } = await urlRes.json();

        const uploadRes = await fetch(upload_url, {
          method: "PUT",
          body: image,
          headers: { "Content-Type": image.type },
        });
        if (!uploadRes.ok) throw new Error("Failed to upload image to S3.");

        imageBucket = bucket;
        imageKey = key;
      }

      const apiResponse = await fetch(API_GATEWAY_URL, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          post_id: postId,
          text: text,
          image_bucket: imageBucket,
          image_key: imageKey,
        }),
      });

      if (!apiResponse.ok) throw new Error(`API Error: ${apiResponse.status}`);
      const moderationResults = await apiResponse.json();

      navigate("/results", {
        state: {
          text,
          hasImage: !!image,
          imagePreview,
          submittedAt: new Date().toISOString(),
          status: moderationResults.status,
          textIssues: moderationResults.text_issues || [],
          imageIssues: moderationResults.image_issues || [],
          rawTextScores: moderationResults.raw_text_scores || {},
        },
      });
    } catch (error) {
      console.error("Moderation Error:", error);
      alert("An error occurred. Check the console for details.");
    } finally {
      setIsLoading(false);
    }
  };

  const isFormValid = text.trim().length > 0 || image !== null;

  return (
    <div className="flex min-h-screen flex-col bg-background">
      <Header />

      <main className="relative flex-1 overflow-hidden py-12">
        {/* Decorative orbs */}
        <div className="orb orb-primary" style={{ width: '250px', height: '250px', top: '5%', right: '-5%', opacity: '0.15' }} />
        <div className="orb orb-secondary" style={{ width: '200px', height: '200px', bottom: '10%', left: '-5%', opacity: '0.1' }} />

        <div className="container relative mx-auto px-4">
          <div className="mx-auto max-w-2xl">
            {/* Header */}
            <div className="mb-8 text-center">
              <div className="mb-4 inline-flex items-center justify-center rounded-2xl bg-gradient-primary p-4 shadow-glow-primary">
                <Shield className="h-8 w-8 text-white" />
              </div>
              <h1 className="mb-2 text-3xl font-bold text-foreground">
                AI Content <span className="text-gradient">Moderation</span>
              </h1>
              <p className="text-muted-foreground">
                Advanced contextual analysis powered by RoBERTa deep learning
              </p>
            </div>

            {/* Form Card */}
            <form onSubmit={handleSubmit}>
              <div className="rounded-2xl border border-border/50 bg-white p-6 shadow-card md:p-8">
                {/* Text Input */}
                <div className="mb-6 space-y-3">
                  <label className="text-sm font-semibold text-foreground">
                    Text Content
                  </label>
                  <div className="relative">
                    <Textarea
                      placeholder="Enter caption, comment, or any text content to analyze..."
                      value={text}
                      onChange={(e) => setText(e.target.value)}
                      className="min-h-[150px] resize-none rounded-xl border-border/60 bg-muted/20 transition-all duration-300 focus:bg-white focus:ring-2 focus:ring-primary/20"
                    />
                  </div>
                  <p className="text-xs text-muted-foreground">
                    {text.length} characters
                  </p>
                </div>

                {/* Divider */}
                <div className="mb-6 flex items-center gap-4">
                  <div className="h-px flex-1 bg-gradient-to-r from-transparent via-border to-transparent" />
                  <span className="rounded-full bg-muted px-3 py-1 text-xs font-medium text-muted-foreground">
                    AND / OR
                  </span>
                  <div className="h-px flex-1 bg-gradient-to-r from-transparent via-border to-transparent" />
                </div>

                {/* Image Upload */}
                <div className="mb-8">
                  <ImageUploader
                    onImageSelect={handleImageSelect}
                    preview={imagePreview}
                  />
                </div>

                {/* Info Box */}
                <div className="mb-6 flex items-start gap-3 rounded-xl border border-primary/10 bg-primary/[0.03] p-4">
                  <Brain className="mt-0.5 h-5 w-5 flex-shrink-0 text-primary" />
                  <div className="text-sm">
                    <p className="font-semibold text-foreground">
                      Contextual AI Analysis:
                    </p>
                    <ul className="mt-2 grid gap-1.5 text-muted-foreground sm:grid-cols-2">
                      <li className="flex items-center gap-2">
                        <span className="h-1 w-1 rounded-full bg-primary" />
                        Toxicity & hate speech
                      </li>
                      <li className="flex items-center gap-2">
                        <span className="h-1 w-1 rounded-full bg-primary" />
                        Sarcasm & negation
                      </li>
                      <li className="flex items-center gap-2">
                        <span className="h-1 w-1 rounded-full bg-primary" />
                        Insults & harassment
                      </li>
                      <li className="flex items-center gap-2">
                        <span className="h-1 w-1 rounded-full bg-primary" />
                        Unsafe imagery (Rekognition)
                      </li>
                    </ul>
                  </div>
                </div>

                {/* Submit Button */}
                <Button
                  type="submit"
                  size="lg"
                  disabled={!isFormValid || isLoading}
                  className="w-full bg-gradient-primary text-lg text-white shadow-glow-primary transition-all duration-300 hover:shadow-lg hover:brightness-110 disabled:opacity-50 disabled:shadow-none"
                >
                  {isLoading ? (
                    <>
                      <Loader2 className="mr-2 h-5 w-5 animate-spin" />
                      Analyzing with RoBERTa AI...
                    </>
                  ) : (
                    <>
                      <Sparkles className="mr-2 h-5 w-5" />
                      Submit for AI Moderation
                    </>
                  )}
                </Button>
              </div>
            </form>

            {/* API Note */}
            <p className="mt-6 text-center text-sm text-muted-foreground">
              Powered by Contextual RoBERTa Model with Deep Learning
              <br />
              <span className="text-xs">
                Results stored in DynamoDB • Images analyzed via AWS Rekognition
              </span>
            </p>
          </div>
        </div>
      </main>

      <Footer />
    </div>
  );
}