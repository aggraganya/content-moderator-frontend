import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { Header } from "@/components/Header";
import { Footer } from "@/components/Footer";
import { ImageUploader } from "@/components/ImageUploader";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import { Shield, Send, Loader2, Info } from "lucide-react";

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
    const EC2_BASE_URL = "http://100.49.166.197:8000";  // your EC2 IP
    const API_GATEWAY_URL = "https://9232z2eyb8.execute-api.us-east-1.amazonaws.com/dev/moderate";

    let imageBucket = "";
    let imageKey    = "";

    // Step 1: Get presigned URL from EC2, then upload to S3
    if (image) {
      const cleanFileName = image.name.replace(/[^a-zA-Z0-9.]/g, "_");

      // Ask EC2 for a presigned upload URL
      const urlRes = await fetch(
        `${EC2_BASE_URL}/get-upload-url?post_id=${postId}&filename=${cleanFileName}&file_type=${image.type}`
      );
      if (!urlRes.ok) throw new Error("Failed to get upload URL from server.");
      const { upload_url, bucket, key } = await urlRes.json();

      // Upload directly to S3 using the presigned URL
      const uploadRes = await fetch(upload_url, {
        method: "PUT",
        body: image,
        headers: { "Content-Type": image.type },
      });
      if (!uploadRes.ok) throw new Error("Failed to upload image to S3.");

      imageBucket = bucket;
      imageKey    = key;
    }

    // Step 2: Send to API Gateway / EC2 for moderation
    const apiResponse = await fetch(API_GATEWAY_URL, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        post_id:      postId,
        text:         text,
        image_bucket: imageBucket,
        image_key:    imageKey,
      }),
    });

    if (!apiResponse.ok) throw new Error(`API Error: ${apiResponse.status}`);
    const moderationResults = await apiResponse.json();

    navigate("/results", {
      state: {
        text,
        hasImage:      !!image,
        imagePreview,
        submittedAt:   new Date().toISOString(),
        status:        moderationResults.status,
        textIssues:    moderationResults.text_issues  || [],
        imageIssues:   moderationResults.image_issues || [],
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
    <div className="flex min-h-screen flex-col">
      <Header />

      <main className="flex-1 bg-background py-12">
        <div className="container mx-auto px-4">
          <div className="mx-auto max-w-2xl">
            {/* Header */}
            <div className="mb-8 text-center">
              <div className="mb-4 inline-flex items-center justify-center rounded-2xl bg-gradient-primary p-4">
                <Shield className="h-8 w-8 text-primary-foreground" />
              </div>
              <h1 className="mb-2 text-3xl font-bold">AI Content Moderation</h1>
              <p className="text-muted-foreground">
                Advanced contextual analysis with RoBERTa deep learning
              </p>
            </div>

            {/* Form Card */}
            <form onSubmit={handleSubmit}>
              <div className="rounded-2xl border bg-card p-6 shadow-card md:p-8">
                {/* Text Input */}
                <div className="mb-6 space-y-3">
                  <label className="text-sm font-medium text-foreground">
                    Text Content
                  </label>
                  <Textarea
                    placeholder="Enter caption, comment, or any text content to analyze..."
                    value={text}
                    onChange={(e) => setText(e.target.value)}
                    className="min-h-[150px] resize-none border-border bg-background focus:ring-2 focus:ring-primary/20"
                  />
                  <p className="text-xs text-muted-foreground">
                    {text.length} characters
                  </p>
                </div>

                {/* Divider */}
                <div className="mb-6 flex items-center gap-4">
                  <div className="h-px flex-1 bg-border" />
                  <span className="text-xs text-muted-foreground">AND / OR</span>
                  <div className="h-px flex-1 bg-border" />
                </div>

                {/* Image Upload */}
                <div className="mb-8">
                  <ImageUploader
                    onImageSelect={handleImageSelect}
                    preview={imagePreview}
                  />
                </div>

                {/* Info Box */}
                <div className="mb-6 flex items-start gap-3 rounded-xl bg-accent p-4">
                  <Info className="mt-0.5 h-5 w-5 flex-shrink-0 text-accent-foreground" />
                  <div className="text-sm text-accent-foreground">
                    <p className="font-medium">Contextual AI Analysis:</p>
                    <ul className="mt-1 list-inside list-disc text-muted-foreground">
                      <li>Toxicity, hate speech, and threats</li>
                      <li>Contextual understanding (sarcasm, negation)</li>
                      <li>Insults and harassment detection</li>
                      <li>Explicit or unsafe imagery (AWS Rekognition)</li>
                    </ul>
                  </div>
                </div>

                {/* Submit Button */}
                <Button
                  type="submit"
                  size="lg"
                  disabled={!isFormValid || isLoading}
                  className="w-full bg-gradient-primary text-lg hover:opacity-90 disabled:opacity-50"
                >
                  {isLoading ? (
                    <>
                      <Loader2 className="mr-2 h-5 w-5 animate-spin" />
                      Analyzing with RoBERTa AI...
                    </>
                  ) : (
                    <>
                      <Send className="mr-2 h-5 w-5" />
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
              Results stored in DynamoDB • Images analyzed via AWS Rekognition
            </p>
          </div>
        </div>
      </main>

      <Footer />
    </div>
  );
}