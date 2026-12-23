"use client";
import Image from "next/image";
import { motion } from "framer-motion";
import { useTheme } from "@/context/ThemeContext";
import { useTranslation } from "react-i18next";

export default function HeroSection({ themeName, theme }) {
  const { t } = useTranslation("privacyPolicy");

  return (
    <div className="relative h-[60vh] w-full">
      <Image
        src={
          themeName === "dark"
            ? "/HomePageImage/asdasdas.webp"
            : "/HomePageImage/asdasdas.webp"
        }
        alt={t("cancellationPolicy.altImage", {
          defaultValue: "Great Sphinx of Giza",
        })}
        fill
        quality={75} // ✅ ضغط الصورة
        sizes="(max-width: 768px) 100vw, (max-width: 1200px) 80vw, 1200px" // ✅ صور متجاوبة
        priority // ✅ تحميل سريع للصورة الأساسية
        placeholder="blur" // ✅ صورة منخفضة الجودة أثناء التحميل
        blurDataURL="/HomePageImage/apple-touch-icon.png" // نسخة مصغرة للتحميل التدريجي
        className="object-cover brightness-75"
      />

      <div aria-hidden="true" className="absolute inset-0 flex flex-col items-center justify-center text-center">
        <motion.p
          initial={{ opacity: 0, y: -50 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 1 }}
          className={`${theme.title} text-5xl px-6 py-3 rounded-md shadow-lg`}
        >
          WASET TRAVEL
        </motion.p>
        <motion.p
          initial={{ opacity: 0, y: 50 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 1.2 }}
          className={`${theme.pictext} mt-4 text-4xl md:text-4xl`}
        >
          {t("title")}
        </motion.p>
      </div>
    </div>
  );
}
