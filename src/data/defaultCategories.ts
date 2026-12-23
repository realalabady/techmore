import { media } from "../config/media";
import type { Category } from "../types";

/** معرّف ثابت: القسم البارز أسفل الرئيسية (ركن القهوة) يربط بهذا التصنيف. */
export const SPOTLIGHT_ID = "coffee";

/**
 * نقطة بداية فقط: تُكتب في قاعدة البيانات بضغطة من صفحة التصنيفات وهي فارغة،
 * وبعدها يعدّلها الأدمن أو يحذفها. واجهة المتجر لا تقرأ من هنا أبداً.
 */
export const DEFAULT_CATEGORIES: Category[] = [
  {
    id: "blenders",
    name: "الخلاطات والعجّانات",
    nameEn: "Blenders & Mixers",
    icon: "CupSoda",
    image: media.categories.blenders,
    order: 0,
    showInHeader: true,
    showInFooter: true,
    showOnHome: true,
  },
  {
    id: SPOTLIGHT_ID,
    name: "ماكينات القهوة",
    nameEn: "Coffee Machines",
    icon: "Coffee",
    image: media.categories.coffee,
    order: 1,
    showInHeader: true,
    showInFooter: true,
    showOnHome: true,
  },
  {
    id: "cooking",
    name: "الأفران والطبخ",
    nameEn: "Ovens & Cooking",
    icon: "CookingPot",
    image: media.categories.cooking,
    order: 2,
    showInHeader: true,
    showInFooter: true,
    showOnHome: true,
  },
  {
    id: "fridges",
    name: "الثلاجات",
    nameEn: "Refrigerators",
    icon: "Refrigerator",
    image: media.categories.fridges,
    order: 3,
    showInHeader: false,
    showInFooter: true,
    showOnHome: true,
  },
  {
    id: "laundry",
    name: "الغسيل والتجفيف",
    nameEn: "Laundry",
    icon: "WashingMachine",
    image: media.categories.laundry,
    order: 4,
    showInHeader: true,
    showInFooter: true,
    showOnHome: true,
  },
  {
    id: "vacuums",
    name: "المكانس",
    nameEn: "Vacuum Cleaners",
    icon: "BrushCleaning",
    image: media.categories.vacuums,
    order: 5,
    showInHeader: false,
    showInFooter: true,
    showOnHome: true,
  },
];
