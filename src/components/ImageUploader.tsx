import { useState, useCallback } from "react";
import { Upload, X, Image as ImageIcon, Sparkles } from "lucide-react";
import { cn } from "@/lib/utils";

interface ImageUploaderProps {
  onImageSelect: (file: File | null) => void;
  preview: string | null;
}

export function ImageUploader({ onImageSelect, preview }: ImageUploaderProps) {
  const [isDragging, setIsDragging] = useState(false);

  const handleDragOver = useCallback((e: React.DragEvent) => {
    e.preventDefault();
    setIsDragging(true);
  }, []);

  const handleDragLeave = useCallback((e: React.DragEvent) => {
    e.preventDefault();
    setIsDragging(false);
  }, []);

  const handleDrop = useCallback(
    (e: React.DragEvent) => {
      e.preventDefault();
      setIsDragging(false);
      const file = e.dataTransfer.files[0];
      if (file && file.type.startsWith("image/")) {
        onImageSelect(file);
      }
    },
    [onImageSelect]
  );

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      onImageSelect(file);
    }
  };

  const clearImage = () => {
    onImageSelect(null);
  };

  return (
    <div className="space-y-3">
      <label className="text-sm font-medium text-foreground">
        Image Upload (Optional)
      </label>

      {preview ? (
        <div className="group relative overflow-hidden rounded-2xl border border-border/50 bg-muted shadow-card transition-all duration-300">
          <img
            src={preview}
            alt="Preview"
            className="h-48 w-full object-cover transition-transform duration-500 group-hover:scale-105"
          />
          <div className="absolute inset-0 bg-gradient-to-t from-black/20 to-transparent opacity-0 transition-opacity duration-300 group-hover:opacity-100" />
          <button
            type="button"
            onClick={clearImage}
            className="absolute right-3 top-3 rounded-full bg-white/90 p-1.5 shadow-md backdrop-blur-sm transition-all duration-200 hover:bg-white hover:scale-110"
          >
            <X className="h-4 w-4 text-foreground" />
          </button>
        </div>
      ) : (
        <div
          onDragOver={handleDragOver}
          onDragLeave={handleDragLeave}
          onDrop={handleDrop}
          className={cn(
            "relative flex h-48 cursor-pointer flex-col items-center justify-center rounded-2xl border-2 border-dashed transition-all duration-300",
            isDragging
              ? "border-primary bg-primary/5 scale-[1.02] shadow-glow-primary"
              : "border-border/60 bg-muted/30 hover:border-primary/40 hover:bg-primary/[0.03]"
          )}
        >
          <input
            type="file"
            accept="image/*"
            onChange={handleFileChange}
            className="absolute inset-0 cursor-pointer opacity-0"
          />
          <div className="flex flex-col items-center gap-3 text-muted-foreground">
            <div
              className={cn(
                "rounded-2xl p-4 transition-all duration-300",
                isDragging
                  ? "bg-gradient-primary text-white shadow-glow-primary scale-110"
                  : "bg-muted"
              )}
            >
              {isDragging ? (
                <Sparkles className="h-6 w-6" />
              ) : (
                <ImageIcon className="h-6 w-6" />
              )}
            </div>
            <div className="text-center">
              <p className="text-sm font-medium">
                {isDragging
                  ? "Drop your image here"
                  : "Drag & drop or click to upload"}
              </p>
              <p className="mt-1 text-xs text-muted-foreground/70">
                PNG, JPG, GIF up to 10MB
              </p>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
