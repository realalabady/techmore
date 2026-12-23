import React, { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { AnimatePresence, motion, useReducedMotion } from "motion/react";
import ProductCard from "../../components/ProductCard/ProductCard";
import { useStore } from "../../store/useStore";
import { media } from "../../config/media";
import { SPOTLIGHT_ID } from "../../data/defaultCategories";
import { heroSources } from "../../utils/heroSlides";
import {
  categoryPath,
  isCategoryOnHome,
  isProductOnHome,
  isProductVisible,
} from "../../utils/storefront";
import "./Home.css";

/** ما نلتزم به في كل طلب. */
const PROMISES = [
  { name: "أصلي", note: "من الوكيل أو الموزّع المعتمد، بختم المصنع." },
  { name: "ضمان", note: "مدته وجهته مكتوبتان على صفحة كل جهاز." },
  { name: "شحن", note: "لكل مدن المملكة، ومجاني فوق 250 ر.س." },
  { name: "دعم", note: "نساعدك تختار قبل الشراء، ونتابع بعده." },
];

const ease = [0.22, 1, 0.36, 1] as [number, number, number, number];
const SLIDE_MS = 5000;

const Home: React.FC = () => {
  const { products, categories, user, heroSlides } = useStore();
  const reduce = useReducedMotion();
  const [slide, setSlide] = useState(0);

  // صور الواجهة يديرها الأدمن. العدد قد يقلّ والصفحة مفتوحة، فنلفّ المؤشر.
  const slides = heroSlides ?? [];
  const slideCount = slides.length;
  const active = slideCount ? slide % slideCount : 0;
  const current = slides[active];
  const sources = current && heroSources(current.image);

  // تبديل تلقائي للشرائح، ويتوقف إن طلب المستخدم تقليل الحركة.
  useEffect(() => {
    if (reduce || slideCount < 2) return;
    const id = window.setInterval(
      () => setSlide((i) => (i + 1) % slideCount),
      SLIDE_MS,
    );
    return () => window.clearInterval(id);
  }, [reduce, slideCount]);

  // ما يظهر هنا يختاره الأدمن من لوحة التحكم (التصنيفات والمنتجات).
  const homeCategories = categories.filter(isCategoryOnHome);
  const shelf = products.filter(
    (p) => isProductVisible(p) && isProductOnHome(p),
  );
  const heroCategory = homeCategories[0];
  const spotlight = categories.find((c) => c.id === SPOTLIGHT_ID);
  const showSpotlight = !spotlight || isCategoryOnHome(spotlight);

  const rise = (i = 0) => ({
    initial: reduce ? false : { opacity: 0, y: 20 },
    whileInView: { opacity: 1, y: 0 },
    viewport: { once: true, amount: 0.2 },
    transition: { duration: 0.6, delay: i * 0.06, ease },
  });

  return (
    <div className="home">
      {/* ١. الواجهة: الصورة يساراً والنص على لوح كحلي يميناً */}
      <section className="hero">
        <div className="hero-stage">
          <AnimatePresence mode="sync">
            {current && sources && (
              <motion.div
                key={current.id}
                className="hero-layer"
                initial={reduce ? { opacity: 1 } : { opacity: 0, scale: 1.04 }}
                animate={{ opacity: 1, scale: 1 }}
                exit={{ opacity: 0 }}
                transition={{ duration: reduce ? 0 : 1.2, ease }}
              >
                {/* المكتب يأخذ قصّة ٣:٢ على يسار اللوح، والجوال مربّعاً كاملاً. */}
                <picture>
                  <source media="(min-width: 981px)" srcSet={sources.wide} />
                  <img
                    src={sources.square}
                    alt={current.caption}
                    className="hero-img"
                    decoding="async"
                    fetchPriority="high"
                  />
                </picture>
              </motion.div>
            )}
          </AnimatePresence>
          <div className="hero-scrim" />

          <div className="container hero-foot">
            <span className="meta hero-caption">{current?.caption}</span>
            {slideCount > 1 && (
              <div className="hero-dots">
                {slides.map((s, i) => (
                  <button
                    key={s.id}
                    className={`hero-dot ${i === active ? "is-on" : ""}`}
                    aria-label={`الشريحة ${i + 1}`}
                    aria-current={i === active}
                    onClick={() => setSlide(i)}
                  />
                ))}
              </div>
            )}
          </div>
        </div>

          <div className="container hero-inner">
          <motion.div
            className="hero-text"
            initial={reduce ? false : { opacity: 0, y: 22 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.8, ease }}
          >
            <span className="meta hero-eyebrow">TechMore · أجهزة منزلية</span>
            <h1 className="display hero-title">أجهزة تعمل كما وُعدت</h1>
            <p className="hero-lede">
              خلاطات، ماكينات قهوة، أفران، ثلاجات وغسالات. أصلية، بضمان مكتوب
              وسعر واضح.
            </p>
            <div className="hero-buttons">
              <Link to="/products" className="btn btn-primary btn-lg">
                تصفّح الأجهزة
              </Link>
              {heroCategory && (
                <Link
                  to={categoryPath(heroCategory)}
                  className="btn btn-outline btn-lg"
                >
                  {heroCategory.name}
                </Link>
              )}
            </div>
          </motion.div>
        </div>
      </section>

      {/* ٢. التصنيفات: من قاعدة البيانات، والأدمن يختار ما يظهر منها هنا */}
      {homeCategories.length > 0 && (
        <section className="section-tight cats">
          <div className="container">
            <motion.header className="sec-head" {...rise()}>
              <h2 className="display">تسوّق حسب الفئة</h2>
              <Link to="/products" className="section-link">
                كل الأجهزة
              </Link>
            </motion.header>
            <div className="cat-row">
              {homeCategories.map((c, i) => (
                <motion.div key={c.id} {...rise(i)}>
                  <Link to={categoryPath(c)} className="cat">
                    <span className="cat-ring">
                      {c.image ? (
                        <img src={c.image} alt={c.name} loading="lazy" />
                      ) : (
                        <span className="cat-blank" />
                      )}
                    </span>
                    <span className="cat-label">{c.name}</span>
                    <span className="cat-hint meta">اكتشف الفئة</span>
                  </Link>
                </motion.div>
              ))}
            </div>
          </div>
        </section>
      )}

      {/* ٤. ما نلتزم به */}
      <section className="section band stance">
        <div className="container">
          <motion.h2 className="display stance-title" {...rise()}>
            أربعة أشياء نلتزم بها في كل طلب.
          </motion.h2>
          <div className="stance-row">
            {PROMISES.map((s, i) => (
              <motion.div key={s.name} {...rise(i)}>
                <div className="stance-item">
                  <span className="stance-name display">{s.name}</span>
                  <span className="stance-note">{s.note}</span>
                </div>
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      {/* ٥. الرف: المنتجات المختارة للرئيسية. الفارغ لا يراه إلا الأدمن. */}
      {(shelf.length > 0 || user?.role === "admin") && (
        <section className="section">
          <div className="container">
            <motion.header className="sec-head" {...rise()}>
              <h2 className="display">الأكثر طلباً</h2>
              <Link to="/products" className="section-link">
                عرض الكل
              </Link>
            </motion.header>
            {shelf.length > 0 ? (
              <div className="grid grid-4">
                {shelf.map((p, i) => (
                  <motion.div key={p.id} {...rise(i % 4)}>
                    <ProductCard product={p} />
                  </motion.div>
                ))}
              </div>
            ) : (
              <p className="quiet-note">
                لم تختر منتجات للصفحة الرئيسية بعد. فعّل «الرئيسية» بجانب المنتج
                من <Link to="/dashboard/products">صفحة المنتجات</Link> ليظهر هنا.
              </p>
            )}
          </div>
        </section>
      )}

      {/* ٦. ركن القهوة: يختفي إذا أخفى الأدمن تصنيفه من الرئيسية */}
      {showSpotlight && (
        <section className="roll">
          <div className="container roll-grid">
            <motion.div className="roll-photo" {...rise()}>
              <img
                src={media.spotlight}
                alt="ماكينة إسبريسو كروم وفوقها أكواب قهوة"
                loading="lazy"
              />
            </motion.div>
            <motion.div className="roll-text" {...rise(1)}>
              <span className="meta roll-eyebrow">ركن القهوة</span>
              <h2 className="display">قهوة المقهى من مطبخك</h2>
              <p>
                ماكينات إسبريسو، مطاحن وغلايات مختارة للاستعمال اليومي. الضغط
                والسعة والأبعاد مكتوبة على كل جهاز قبل الشراء.
              </p>
              <Link
                to={spotlight ? categoryPath(spotlight) : "/products"}
                className="btn btn-primary btn-lg"
              >
                تصفّح ماكينات القهوة
              </Link>
            </motion.div>
          </div>
        </section>
      )}
    </div>
  );
};

export default Home;
