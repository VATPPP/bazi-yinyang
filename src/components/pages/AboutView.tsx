"use client";

import { SocialLinks } from "@/components/SocialLinks";
import { usePreferences } from "@/components/PreferencesProvider";

export function AboutView() {
  const { locale, t } = usePreferences();

  const principles =
    locale === "vi"
      ? [
          {
            title: "Dễ hiểu, không gây hoang mang",
            body: "Mọi thuật ngữ Bát Tự và Ngũ hành đều giải thích gọn gàng để bạn tự chiêm nghiệm, không dùng ngôn từ hù dọa.",
          },
          {
            title: "Kế thừa cổ thư Tử Bình kinh điển",
            body: "Thuật toán an lá số và luận giải tham chiếu hệ thống cổ thư chính thống được kiểm chứng rộng rãi (Tử Bình Chân Thuyên, Trích Thiên Tủy, Uyên Hải Tử Bình, Tam Mệnh Thông Hội, Cùng Thông Bảo Giám).",
          },
        ]
      : [
          {
            title: "Clear and grounded",
            body: "Bazi and Five Elements concepts are explained simply for personal reflection, without fear-based language.",
          },
          {
            title: "Grounded in classical Ziping canon",
            body: "Chart calculations and frameworks follow verified classical Chinese Bazi treatises widely studied for centuries (Ziping Zhenquan, Di Tian Sui, Yuanhai Ziping, Sanming Tonghui, Qiongtong Baojian).",
          },
        ];

  return (
    <div className="space-y-10">
      <header className="max-w-2xl space-y-3">
        <h1 className="font-serif text-3xl font-bold text-[var(--ink)]">
          {t.about.title}
        </h1>
        <p className="text-[16px] leading-relaxed text-[var(--muted)]">
          {t.about.description}
        </p>
      </header>

      <section className="max-w-2xl space-y-4 border-l-2 border-[var(--jade)] pl-5 text-[15px] leading-relaxed text-[var(--ink)]">
        <p>{t.about.p1}</p>
        <p className="text-[var(--muted)]">{t.about.p2}</p>
      </section>

      <section className="grid gap-4 sm:grid-cols-2">
        {principles.map((item) => (
          <div
            key={item.title}
            className="rounded-2xl border border-[var(--border)] bg-[var(--panel-body)] p-5"
          >
            <h2 className="font-serif text-[18px] font-bold text-[var(--ink)]">
              {item.title}
            </h2>
            <p className="mt-2 text-[14px] leading-relaxed text-[var(--muted)]">
              {item.body}
            </p>
          </div>
        ))}
      </section>

      <section className="max-w-xl space-y-3">
        <h2 className="font-serif text-xl font-bold text-[var(--ink)]">
          {t.about.contactTitle}
        </h2>
        <SocialLinks variant="detailed" />
      </section>
    </div>
  );
}
