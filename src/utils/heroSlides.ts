import { media } from "../config/media";
import type { HeroSlide } from "../types";

// صور الواجهة في الصفحة الرئيسية. يديرها الأدمن من لوحة التحكم وتُحفظ في
// settings/store.hero.slides، وترتيب المصفوفة هو ترتيب العرض.

export const MAX_HERO_SLIDES = 8;

export const isHeroSlideVisible = (s: HeroSlide) => s.visible ?? true;

/** ما يحرّره الأدمن: المحفوظ، أو الصور الافتراضية قبل أول حفظ. */
export const editableHeroSlides = (saved?: HeroSlide[]): HeroSlide[] =>
  saved?.length ? saved : media.hero;

/** ما يراه الزائر. لا تبقى الواجهة بلا صورة: إن لم يظهر شيء تعود الافتراضية. */
export const visibleHeroSlides = (saved?: HeroSlide[]): HeroSlide[] => {
  const shown = (saved ?? []).filter((s) => s.image && isHeroSlideVisible(s));
  return shown.length ? shown : media.hero;
};

const UNSPLASH = "https://images.unsplash.com/";

/** صور Unsplash تُقصّ على الخادم لكل مقاس؛ المرفوعة ملف واحد يقصّه CSS. */
export const heroSources = (image: string) => {
  if (!image.startsWith(UNSPLASH)) return { wide: image, square: image };
  const crop = (w: number, h: number) => {
    const url = new URL(image);
    url.searchParams.set("w", String(w));
    url.searchParams.set("h", String(h));
    return url.toString();
  };
  return { wide: crop(1800, 1200), square: crop(1000, 1000) };
};
