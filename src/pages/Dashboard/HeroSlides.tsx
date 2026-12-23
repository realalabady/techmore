import React, { useCallback, useEffect, useRef, useState } from "react";
import {
  ArrowDown,
  ArrowUp,
  ExternalLink,
  ImagePlus,
  Loader,
  RefreshCw,
  Save,
  Trash2,
} from "lucide-react";
import { Link } from "react-router-dom";
import { useToast } from "../../components/Toast/Toast";
import { getSettings, updateSettings } from "../../services/firestore";
import { uploadImage } from "../../services/storage";
import type { HeroSlide } from "../../types";
import { MIN_SHARP_WIDTH, prepareHeroImage } from "../../utils/heroImage";
import {
  MAX_HERO_SLIDES,
  editableHeroSlides,
  heroSources,
  isHeroSlideVisible,
} from "../../utils/heroSlides";
import "./HeroSlides.css";

/** شريحة قيد التحرير. file = صورة جديدة لم تُرفع بعد، وimage رابطها المحلي. */
interface DraftSlide extends HeroSlide {
  file?: File;
  small?: boolean;
}

const ACCEPT = "image/jpeg,image/png,image/webp";

const HeroSlides: React.FC = () => {
  const { showToast } = useToast();
  // null = لم تُحمَّل بعد. لا نعرض الافتراضية عند الفشل، وإلا حُفظت فوق صور الأدمن.
  const [slides, setSlides] = useState<DraftSlide[] | null>(null);
  const [loadFailed, setLoadFailed] = useState(false);
  const [dirty, setDirty] = useState(false);
  const [preparing, setPreparing] = useState(false);
  const [saving, setSaving] = useState(false);
  const previews = useRef<string[]>([]);

  const load = useCallback(async () => {
    try {
      const settings = await getSettings();
      setSlides(editableHeroSlides(settings?.hero?.slides));
      setLoadFailed(false);
    } catch (error) {
      console.error("Error loading hero slides:", error);
      setLoadFailed(true);
    }
  }, []);

  useEffect(() => {
    load();
  }, [load]);

  // روابط المعاينة المحلية تُحرَّر عند مغادرة الصفحة.
  useEffect(() => {
    const urls = previews.current;
    return () => urls.forEach((url) => URL.revokeObjectURL(url));
  }, []);

  const change = (update: (prev: DraftSlide[]) => DraftSlide[]) => {
    setSlides((prev) => prev && update(prev));
    setDirty(true);
  };

  const patch = (id: string, fields: Partial<DraftSlide>) =>
    change((prev) => prev.map((s) => (s.id === id ? { ...s, ...fields } : s)));

  const move = (index: number, step: -1 | 1) =>
    change((prev) => {
      const next = [...prev];
      [next[index], next[index + step]] = [next[index + step], next[index]];
      return next;
    });

  /** يجهّز الملفات ويعيد ما نجح منها؛ الفاشل يُذكر باسمه. */
  const prepare = async (files: File[]) => {
    setPreparing(true);
    const ready: Pick<DraftSlide, "image" | "file" | "small">[] = [];
    for (const file of files) {
      try {
        const { file: prepared, width } = await prepareHeroImage(file);
        const image = URL.createObjectURL(prepared);
        previews.current.push(image);
        ready.push({ image, file: prepared, small: width < MIN_SHARP_WIDTH });
      } catch (error) {
        console.error("Error preparing hero image:", error);
        showToast(
          `تعذّرت قراءة «${file.name}». استخدم صورة JPG أو PNG أو WebP.`,
          "error",
        );
      }
    }
    setPreparing(false);
    return ready;
  };

  const handleAdd = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const picked = Array.from(e.target.files ?? []);
    e.target.value = "";
    if (!picked.length || !slides) return;
    const room = MAX_HERO_SLIDES - slides.length;
    if (picked.length > room) {
      showToast(`الحد الأقصى ${MAX_HERO_SLIDES} صور.`, "info");
    }
    const ready = await prepare(picked.slice(0, room));
    if (!ready.length) return;
    const stamp = Date.now();
    change((prev) => [
      ...prev,
      ...ready.map((r, i) => ({
        ...r,
        id: `hero_${stamp}_${i}`,
        caption: "",
        visible: true,
      })),
    ]);
  };

  const handleReplace = async (
    id: string,
    e: React.ChangeEvent<HTMLInputElement>,
  ) => {
    const file = e.target.files?.[0];
    e.target.value = "";
    if (!file) return;
    const [ready] = await prepare([file]);
    if (ready) patch(id, ready);
  };

  const handleSave = async () => {
    if (!slides) return;
    setSaving(true);
    const next = [...slides];
    try {
      for (const [i, slide] of next.entries()) {
        if (!slide.file) continue;
        const image = await uploadImage(slide.file, "storefront");
        next[i] = { ...slide, image, file: undefined };
      }
      await updateSettings({
        hero: {
          slides: next.map((s) => ({
            id: s.id,
            image: s.image,
            caption: s.caption.trim(),
            visible: isHeroSlideVisible(s),
          })),
        },
      });
      setDirty(false);
      showToast("تم الحفظ. الصور ظاهرة الآن في الصفحة الرئيسية.", "success");
    } catch (error) {
      console.error("Error saving hero slides:", error);
      showToast("لم تُحفظ الصور. تحقّق من الاتصال وحاول مرة أخرى.", "error");
    } finally {
      // ما رُفع قبل الفشل يبقى مرفوعاً، فلا ترفعه المحاولة التالية مرة ثانية.
      setSlides(next);
      setSaving(false);
    }
  };

  const busy = preparing || saving;
  const visibleCount = (slides ?? []).filter(isHeroSlideVisible).length;

  return (
    <div className="hero-admin">
      <div className="hero-admin-head">
        <p>
          الصور المتحركة أعلى الصفحة الرئيسية. الأفضل صورة عريضة بخلفية داكنة
          والمنتج في وسطها، بعرض 1800 بكسل أو أكثر.
        </p>
        <div className="hero-admin-actions">
          <Link to="/" className="btn btn-outline">
            <ExternalLink size={18} />
            عرض المتجر
          </Link>
          <button
            className="btn btn-primary"
            onClick={handleSave}
            disabled={!dirty || busy}
          >
            {saving ? (
              <Loader className="spinner" size={18} />
            ) : (
              <Save size={18} />
            )}
            {saving ? "جارٍ الحفظ..." : "حفظ التغييرات"}
          </button>
        </div>
      </div>

      {dirty && !saving && (
        <p className="hero-admin-dirty" role="status">
          لديك تغييرات لم تُحفظ بعد.
        </p>
      )}

      {!slides && !loadFailed && (
        <p className="hero-admin-note">جارٍ تحميل الصور...</p>
      )}
      {!slides && loadFailed && (
        <div className="hero-admin-note">
          <p>تعذّر تحميل الصور المحفوظة.</p>
          <button className="btn btn-primary" onClick={load}>
            إعادة المحاولة
          </button>
        </div>
      )}

      {slides && (
        <>
          <ol className="hero-admin-list">
            {slides.map((slide, i) => {
              const visible = isHeroSlideVisible(slide);
              const lastVisible = visible && visibleCount === 1;
              const { wide, square } = heroSources(slide.image);
              return (
                <li
                  key={slide.id}
                  className={`hero-admin-item ${visible ? "" : "is-hidden"}`}
                >
                  <div className="hero-admin-order">
                    <button
                      type="button"
                      className="hero-admin-icon"
                      onClick={() => move(i, -1)}
                      disabled={i === 0 || busy}
                      aria-label={`تقديم الصورة ${i + 1}`}
                      title="تقديم"
                    >
                      <ArrowUp size={16} />
                    </button>
                    <span>{i + 1}</span>
                    <button
                      type="button"
                      className="hero-admin-icon"
                      onClick={() => move(i, 1)}
                      disabled={i === slides.length - 1 || busy}
                      aria-label={`تأخير الصورة ${i + 1}`}
                      title="تأخير"
                    >
                      <ArrowDown size={16} />
                    </button>
                  </div>

                  {/* نفس قصّ الواجهة وتدرّجها، ليرى الأدمن ما سيراه الزائر */}
                  <div className="hero-admin-previews">
                    <figure>
                      <div className="hero-admin-frame is-wide">
                        <img src={wide} alt="" />
                      </div>
                      <figcaption>كمبيوتر</figcaption>
                    </figure>
                    <figure>
                      <div className="hero-admin-frame is-phone">
                        <img src={square} alt="" />
                      </div>
                      <figcaption>جوال</figcaption>
                    </figure>
                  </div>

                  <div className="hero-admin-fields">
                    <label className="form-label" htmlFor={`cap-${slide.id}`}>
                      النص الصغير على الصورة (اختياري)
                    </label>
                    <input
                      id={`cap-${slide.id}`}
                      className="form-input"
                      type="text"
                      maxLength={40}
                      placeholder="مثال: ماكينات القهوة"
                      value={slide.caption}
                      disabled={saving}
                      onChange={(e) =>
                        patch(slide.id, { caption: e.target.value })
                      }
                    />
                    {slide.small && (
                      <p className="hero-admin-warn">
                        الصورة صغيرة وقد تظهر مغبّشة على الشاشات الكبيرة.
                      </p>
                    )}
                    <div className="hero-admin-tools">
                      <label
                        className={`hero-admin-file ${busy ? "is-busy" : ""}`}
                      >
                        <RefreshCw size={16} />
                        استبدال الصورة
                        <input
                          type="file"
                          className="sr-only"
                          accept={ACCEPT}
                          disabled={busy}
                          onChange={(e) => handleReplace(slide.id, e)}
                        />
                      </label>
                      <button
                        type="button"
                        className="show-chip"
                        aria-pressed={visible}
                        disabled={lastVisible || busy}
                        title={
                          lastVisible
                            ? "يجب أن تبقى صورة واحدة ظاهرة على الأقل"
                            : undefined
                        }
                        onClick={() => patch(slide.id, { visible: !visible })}
                      >
                        {visible ? "ظاهرة" : "مخفية"}
                      </button>
                      <button
                        type="button"
                        className="hero-admin-icon is-delete"
                        disabled={lastVisible || busy}
                        aria-label={`حذف الصورة ${i + 1}`}
                        title={
                          lastVisible
                            ? "يجب أن تبقى صورة واحدة ظاهرة على الأقل"
                            : "حذف"
                        }
                        onClick={() =>
                          change((prev) =>
                            prev.filter((s) => s.id !== slide.id),
                          )
                        }
                      >
                        <Trash2 size={16} />
                      </button>
                    </div>
                  </div>
                </li>
              );
            })}
          </ol>

          {slides.length < MAX_HERO_SLIDES ? (
            <label className={`hero-admin-add ${busy ? "is-busy" : ""}`}>
              {preparing ? (
                <Loader className="spinner" size={20} />
              ) : (
                <ImagePlus size={20} />
              )}
              {preparing ? "جارٍ تجهيز الصورة..." : "إضافة صورة"}
              <input
                type="file"
                className="sr-only"
                accept={ACCEPT}
                multiple
                disabled={busy}
                onChange={handleAdd}
              />
            </label>
          ) : (
            <p className="hero-admin-note">
              وصلت للحد الأقصى ({MAX_HERO_SLIDES} صور). احذف صورة لتضيف غيرها.
            </p>
          )}
        </>
      )}
    </div>
  );
};

export default HeroSlides;
