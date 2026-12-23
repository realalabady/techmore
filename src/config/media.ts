import type { HeroSlide } from "../types";

/**
 * صور المتجر: لقطات حقيقية من Unsplash (رخصة Unsplash المجانية، استعمال تجاري
 * بلا إسناد إلزامي). تُخدم من شبكة Unsplash مع قصّ وضغط حسب المقاس.
 */
const unsplash = (id: string, w: number, h?: number) =>
  `https://images.unsplash.com/${id}?auto=format&fit=crop&q=85&w=${w}${h ? `&h=${h}` : ""}`;

const PHOTOS = {
  mixer: "photo-1693875161720-b0c2401c1874", // عجّانة ومحمصة في مطبخ داكن بضوء جانبي
  espresso: "photo-1620052087085-066a45b94877", // ماكينة إسبريسو سوداء وكوب أبيض
  laundryRoom: "photo-1778731660248-044f78e8c1fb", // غسالة ونشافة رماديتان في غرفة غسيل
  washer: "photo-1626806787461-102c1bfaaea1", // غسالة بيضاء بين رفوف خشبية
  blender: "photo-1585237672814-8f85a8118bf6", // إبريق خلاط بفواكه وخضار
  coffeeMachine: "photo-1637029765108-b2eec167fc83", // ماكينة قهوة سوداء على رخام أبيض
  coffeeCorner: "photo-1792332778521-b505227c36bc", // ماكينة إسبريسو كروم وفوقها أكواب
  oven: "photo-1783377996769-8ae94b0bbac9", // فرن مزدوج أخضر بمقابض نحاسية
  range: "photo-1723902499494-47b2b8cc32cf", // موقد غاز ستيل بمفاتيح معدنية
  fridge: "photo-1682888818589-404faaa4dbc9", // ثلاجة بيضاء بمقابض نحاسية
  robotVacuum: "photo-1653990480360-31a12ce9723e", // مكنسة روبوت سوداء على أرضية خشب
  kitchen: "photo-1639405069836-f82aa6dcb900", // مطبخ حديث بفرن وثلاجة ستيل
} as const;

export const media = {
  /** صور بداية للواجهة، يستبدلها الأدمن من لوحة التحكم. */
  hero: [
    {
      id: "default-kitchen",
      image: unsplash(PHOTOS.mixer, 1800, 1200),
      caption: "أجهزة المطبخ",
    },
    {
      id: "default-coffee",
      image: unsplash(PHOTOS.espresso, 1800, 1200),
      caption: "القهوة",
    },
    {
      id: "default-laundry",
      image: unsplash(PHOTOS.laundryRoom, 1800, 1200),
      caption: "الغسيل والتجفيف",
    },
  ] as HeroSlide[],
  /** صور بداية للتصنيفات، يستبدلها الأدمن من لوحة التحكم. */
  categories: {
    blenders: unsplash(PHOTOS.blender, 640, 640),
    coffee: unsplash(PHOTOS.coffeeMachine, 640, 640),
    cooking: unsplash(PHOTOS.oven, 640, 640),
    fridges: unsplash(PHOTOS.fridge, 640, 640),
    laundry: unsplash(PHOTOS.washer, 640, 640),
    vacuums: unsplash(PHOTOS.robotVacuum, 640, 640),
  },
  aboutHero: unsplash(PHOTOS.kitchen, 1200, 800),
  aboutBand: unsplash(PHOTOS.range, 2400, 1030),
  /** صورة القسم البارز أسفل الرئيسية (ركن القهوة). */
  spotlight: unsplash(PHOTOS.coffeeCorner, 1200, 960),
};
