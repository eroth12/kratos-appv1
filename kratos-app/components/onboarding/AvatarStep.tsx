"use client";

import { useState, useRef } from "react";
import { Camera } from "lucide-react";
import { useRouter } from "next/navigation";
import ImageCropModal from "./ImageCropModal";
import { saveUserData, getUserData } from "@/lib/userStorage";

export default function AvatarStep() {
    const router = useRouter();
    const storedUserData = getUserData();

    // Cropped image (what user sees everywhere)
    const [image, setImage] = useState<string | null>(
        storedUserData.profilePicture || null
    );

    // Original image (source of truth, never modified)
    const [originalImage, setOriginalImage] = useState<string | null>(
        storedUserData.originalProfilePicture || null
    );

    // Image currently being cropped
    const [selectedImage, setSelectedImage] = useState<string>("");

    const [showCropModal, setShowCropModal] = useState(false);
    const fileInputRef = useRef<HTMLInputElement>(null);

    /**
     * User selects a NEW image file
     * 👉 This is the ONLY place originalProfilePicture is ever set
     */
    const handleImageSelect = (e: React.ChangeEvent<HTMLInputElement>) => {
        const file = e.target.files?.[0];
        if (!file) return;

        if (!file.type.startsWith("image/")) {
            alert("Please select an image file");
            if (fileInputRef.current) fileInputRef.current.value = "";
            return;
        }

        const reader = new FileReader();
        reader.onloadend = () => {
            const result = reader.result as string;
            if (result) {
                // Save original ONCE
                setOriginalImage(result);
                saveUserData({ originalProfilePicture: result });

                // Crop starts from original
                setSelectedImage(result);
                setShowCropModal(true);
            }
        };

        reader.readAsDataURL(file);

        // Allow re-selecting the same file later
        setTimeout(() => {
            if (fileInputRef.current) {
                fileInputRef.current.value = "";
            }
        }, 100);
    };

    /**
     * User saves a crop
     * 👉 ONLY save cropped image
     * 👉 NEVER touch original here
     */
    const handleCropSave = (croppedImage: string) => {
        setImage(croppedImage);

        saveUserData({
            profilePicture: croppedImage,
        });

        setShowCropModal(false);
        setSelectedImage("");
    };

    const handleCropCancel = () => {
        setShowCropModal(false);
        setSelectedImage("");
    };

    /**
     * Recrop always uses the ORIGINAL image
     */
    const handleRecropPicture = () => {
        if (originalImage) {
            setSelectedImage(originalImage);
            setShowCropModal(true);
        }
    };

    return (
        <div className="flex min-h-[80vh] w-full flex-col justify-center space-y-8 text-center">

            <h1 className="text-3xl font-semibold">Add a profile photo</h1>

            <p className="text-zinc-300">Optional, but recommended.</p>

            <div className="flex justify-center">
                <div className="h-32 w-32 overflow-hidden rounded-full bg-zinc-800">
                    {image && (
                        <img
                            src={image}
                            alt="avatar"
                            className="h-full w-full object-cover"
                        />
                    )}
                </div>
            </div>

            {/* FILE INPUT */}
            <input
                ref={fileInputRef}
                type="file"
                accept="image/*"
                onChange={handleImageSelect}
                className="hidden"
            />

            <div className="flex flex-col items-center gap-1">
                <button
                    type="button"
                    onClick={() => fileInputRef.current?.click()}
<<<<<<< Updated upstream
                    className="mx-auto flex h-14 w-full max-w-xs items-center justify-center gap-2 rounded-full bg-red-600 text-lg font-semibold text-white hover:bg-red-700 active:bg-red-800 transition"
=======
                    className="mx-auto flex h-14 w-full max-w-lg items-center justify-center gap-2 rounded-full bg-red-600 text-lg font-semibold text-white hover:bg-red-700 active:bg-red-800 transition"
>>>>>>> Stashed changes
                >
                    <Camera className="h-7 w-7" />
                    Choose profile picture
                </button>

                {image && (
                    <button
                        type="button"
                        onClick={handleRecropPicture}
                        className="text-sm text-zinc-400 hover:text-red-600 transition-colors"
                    >
                        Recrop Picture
                    </button>
                )}
            </div>

            {/* CONTINUE / SKIP */}
            {image ? (
                <button
                    onClick={() => router.push("/profile")}
                    className="mx-auto h-16 w-full max-w-sm rounded-full bg-red-600 text-2xl font-bold text-white ring-4 ring-yellow-400 hover:bg-red-700 active:bg-red-800 transition"
                >
                    Continue To Your Profile!
                </button>
            ) : (
                <button
                    onClick={() => router.push("/profile")}
                    className="mx-auto h-12 w-full max-w-xs rounded-full border border-border text-muted-foreground"
                >
                    Skip for now
                </button>
            )}

            {/* CROP MODAL */}
            {showCropModal && selectedImage && (
                <ImageCropModal
                    imageSrc={selectedImage}
                    onCancel={handleCropCancel}
                    onSave={handleCropSave}
                />
            )}
        </div>
    );
}
