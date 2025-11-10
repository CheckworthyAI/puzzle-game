"use client";

import { useRef } from "react";

type Props = {
  onUpload: (img: string) => void;
  disabled?: boolean;
};

export default function ImageUploader({ onUpload, disabled }: Props) {
  const fileInputRef = useRef<HTMLInputElement | null>(null);

  function handleFileChange(e: React.ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0];
    if (!file) return;

    const url = URL.createObjectURL(file);
    onUpload(url);
  }

  return (
    <div className="flex flex-col items-center gap-2 text-sm text-stone-600">
      <button
        type="button"
        disabled={disabled}
        onClick={() => fileInputRef.current?.click()}
        className="rounded-full bg-amber-500 px-6 py-2 text-sm font-semibold text-white shadow-md transition hover:bg-amber-400 disabled:cursor-not-allowed disabled:bg-stone-400"
      >
        Upload Image
      </button>
      <p className="text-xs text-stone-500">PNG or JPG up to 5 MB</p>
      <input
        ref={fileInputRef}
        type="file"
        accept="image/*"
        className="hidden"
        onChange={handleFileChange}
        disabled={disabled}
      />
    </div>
  );
}
