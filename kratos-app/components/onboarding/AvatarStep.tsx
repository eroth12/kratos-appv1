"use client";

import { useState, useRef, useEffect } from "react";
import { Camera } from "lucide-react";
import { useRouter } from "next/navigation";
import ImageCropModal from "./ImageCropModal";
import { saveUserData, getUserData } from "@/lib/userStorage";

export default function AvatarStep() {
    const router = useRouter();
    const storedUserData = getUserData();
    const [image, setImage] = useState<string | null>(storedUserData.profilePicture || null);
    const [selectedImage, setSelectedImage] = useState<string>("");
    const [showCropModal, setShowCropModal] = useState(false);
    const fileInputRef = useRef<HTMLInputElement>(null);

    const handleImageSelect = (e: React.ChangeEvent<HTMLInputElement>) => {
        const file = e.target.files?.[0];
        if (!file) {
            return;
        }

        // Validate file type
        if (!file.type.startsWith("image/")) {
            alert("Please select an image file");
            if (fileInputRef.current) {
                fileInputRef.current.value = "";
            }
            return;
        }

        const reader = new FileReader();
        reader.onloadend = () => {
            const result = reader.result as string;
            if (result) {
                setSelectedImage(result);
                setShowCropModal(true);
            }
        };
        reader.onerror = () => {
            console.error("Error reading file");
            alert("Error reading image file. Please try again.");
            if (fileInputRef.current) {
                fileInputRef.current.value = "";
            }
        };
        reader.readAsDataURL(file);

        // Reset the input value so the same file can be selected again
        setTimeout(() => {
            if (fileInputRef.current) {
                fileInputRef.current.value = "";
            }
        }, 100);
    };

    const handleCropSave = (croppedImage: string) => {
        setImage(croppedImage);
        // Save profile picture to localStorage
        saveUserData({ profilePicture: croppedImage });
        setShowCropModal(false);
        setSelectedImage("");
    };

    const handleCropCancel = () => {
        setShowCropModal(false);
        setSelectedImage("");
    };

    const handleRecropPicture = () => {
        if (image) {
            setSelectedImage(image);
            setShowCropModal(true);
        }
    };

    return (
        <div className="flex min-h-[80vh] flex-col items-center justify-center space-y-8 text-center">
            <h1 className="text-3xl font-semibold">
                Add a profile photo
            </h1>

            <p className="text-zinc-300">
                Optional, but recommended.
            </p>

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

            {/* CHOOSE PHOTO BUTTON */}
            <input
                ref={fileInputRef}
                type="file"
                accept="image/*"
                onChange={handleImageSelect}
                className="hidden"
                id="avatar-upload"
            />
            <div className="flex flex-col items-center gap-1">
                <button
                    type="button"
                    onClick={() => fileInputRef.current?.click()}
                    className="mx-auto flex h-14 w-full max-w-md px-15 py-4 cursor-pointer items-center justify-center gap-2 rounded-full bg-red-600 text-lg font-semibold text-white hover:bg-red-700 active:bg-red-800 transition"
                >
                    <Camera className="h-7 w-10" />
                    Choose profile picture
                </button>

                {image && (
                    <button
                        type="button"
                        onClick={handleRecropPicture}
                        className="text-sm text-zinc-400 hover:text-red-600 transition-colors cursor-pointer"
                    >
                        Recrop Picture
                    </button>
                )}
            </div>

            {/* CONTINUE / SKIP */}
            {image ? (
                <button
                    onClick={() => router.push("/profile")}
                    className="mx-auto h-16 w-full max-w-sm rounded-full bg-red-600 text-2xl font-bold text-white
             ring-4 ring-yellow-400
             hover:bg-red-700 active:bg-red-800 transition"
                >
                    Continue To Your Profile!
                </button>

            ) : (
                <button
                    onClick={() => router.push("/profile")}
                    className="mx-auto h-12 w-full max-w-xs px-10 rounded-full border border-border text-muted-foreground"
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
