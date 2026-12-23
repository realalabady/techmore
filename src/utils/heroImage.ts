// تجهيز صورة الواجهة قبل الرفع: صورة جوال بحجم 8 ميجابايت تُبطئ أول ما يراه
// الزائر ويرفضها storage.rules (الحد 5 ميجابايت)، فتُصغَّر وتُضغط في المتصفح.

const MAX_SIDE = 2000;
const NAVY = "#071b2b";

/** أصغر من هذا تظهر مغبّشة على شاشة الكمبيوتر. */
export const MIN_SHARP_WIDTH = 1200;

export interface PreparedImage {
  file: File;
  width: number;
}

const loadImage = (url: string): Promise<HTMLImageElement> =>
  new Promise((resolve, reject) => {
    const img = new Image();
    img.onload = () => resolve(img);
    img.onerror = () => reject(new Error("unreadable image"));
    img.src = url;
  });

const toBlob = (canvas: HTMLCanvasElement, type: string) =>
  new Promise<Blob | null>((resolve) => canvas.toBlob(resolve, type, 0.85));

/** يرمي خطأ إن كان الملف ليس صورة يستطيع المتصفح قراءتها (مثل HEIC). */
export const prepareHeroImage = async (file: File): Promise<PreparedImage> => {
  const url = URL.createObjectURL(file);
  try {
    const img = await loadImage(url);
    const { naturalWidth, naturalHeight } = img;
    if (!naturalWidth || !naturalHeight) throw new Error("empty image");

    const scale = Math.min(1, MAX_SIDE / Math.max(naturalWidth, naturalHeight));
    const canvas = document.createElement("canvas");
    canvas.width = Math.round(naturalWidth * scale);
    canvas.height = Math.round(naturalHeight * scale);
    const ctx = canvas.getContext("2d");
    if (!ctx) throw new Error("no canvas");
    // الخلفية الشفافة تصبح كحلية، وهو لون لوح الواجهة نفسه.
    ctx.fillStyle = NAVY;
    ctx.fillRect(0, 0, canvas.width, canvas.height);
    ctx.drawImage(img, 0, 0, canvas.width, canvas.height);

    // متصفح لا يكتب WebP يعيد PNG ضخماً بدلاً منه، فنطلب JPEG.
    let blob = await toBlob(canvas, "image/webp");
    if (blob?.type !== "image/webp") blob = await toBlob(canvas, "image/jpeg");
    if (!blob) throw new Error("encode failed");

    const ext = blob.type === "image/webp" ? "webp" : "jpg";
    return {
      file: new File([blob], `hero.${ext}`, { type: blob.type }),
      width: naturalWidth,
    };
  } finally {
    URL.revokeObjectURL(url);
  }
};
