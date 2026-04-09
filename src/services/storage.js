// Photo compression + Firebase Storage upload
// Compresses to max 800px width before upload

import { ref, uploadBytes, getDownloadURL } from "firebase/storage";
import { storage } from "./firebase";

/**
 * Compress image to max 800px width
 * @param {File} file - Image file to compress
 * @returns {Promise<Blob>} Compressed image blob
 */
export function compressImage(file) {
    return new Promise((resolve, reject) => {
        const reader = new FileReader();
        reader.onload = (e) => {
            const img = new Image();
            img.onload = () => {
                const canvas = document.createElement("canvas");
                const MAX_WIDTH = 800;
                let width = img.width;
                let height = img.height;

                if (width > MAX_WIDTH) {
                    height = (height * MAX_WIDTH) / width;
                    width = MAX_WIDTH;
                }

                canvas.width = width;
                canvas.height = height;
                const ctx = canvas.getContext("2d");
                ctx.drawImage(img, 0, 0, width, height);
                canvas.toBlob(
                    (blob) => resolve(blob),
                    "image/jpeg",
                    0.8
                );
            };
            img.onerror = reject;
            img.src = e.target.result;
        };
        reader.onerror = reject;
        reader.readAsDataURL(file);
    });
}

/**
 * Convert file to base64 string
 */
export function fileToBase64(file) {
    return new Promise((resolve, reject) => {
        const reader = new FileReader();
        reader.onload = () => resolve(reader.result);
        reader.onerror = reject;
        reader.readAsDataURL(file);
    });
}

/**
 * Upload image to Firebase Storage and return download URL
 * @param {File|Blob} file - Image file
 * @param {string} issueId - Issue document ID
 * @returns {Promise<string>} Download URL
 */
export async function uploadIssuePhoto(file, issueId) {
    const compressed = file instanceof Blob && file.type
        ? await compressImage(file)
        : file;

    const storageRef = ref(storage, `issues/${issueId}/${Date.now()}.jpg`);
    await uploadBytes(storageRef, compressed);
    const url = await getDownloadURL(storageRef);
    return url;
}
