"use client";

import { useState } from "react";
import { ElementsCategorySidebar } from "@/components/ElementsCategorySidebar";
import { usePreferences } from "@/components/PreferencesProvider";
import { Select } from "@/components/Select";
import {
  ELEMENTS_DATA,
  ELEMENT_KEYS,
  getElementRelation,
  type ElementKey,
} from "@/lib/elements-data";

export function ElementsView() {
  const { locale, t } = usePreferences();
  const [selected, setSelected] = useState<ElementKey>("wood");
  const [first, setFirst] = useState<ElementKey>("water");
  const [second, setSecond] = useState<ElementKey>("wood");

  const profile = ELEMENTS_DATA[selected];
  const relation = getElementRelation(first, second);
  const firstName = ELEMENTS_DATA[first].name[locale];
  const secondName = ELEMENTS_DATA[second].name[locale];

  const labels =
    locale === "vi"
      ? {
          season: "Mùa đại diện",
          direction: "Hướng tham khảo",
          numbers: "Con số",
          relations: "Quan hệ sinh khắc",
          generates: "Tương sinh (mình sinh)",
          generatedBy: "Được sinh (nuôi dưỡng)",
          controls: "Tương khắc (mình khắc)",
          controlledBy: "Bị khắc (cần tiết chế)",
          favorableColors: "Màu sắc hợp",
          avoidColors: "Màu sắc nên tiết chế",
          tipTitle: "Gợi ý cân bằng",
          checkerTitle: "Tra nhanh tương hợp giữa 2 hành",
          checkerA: "Hành thứ nhất",
          checkerB: "Hành thứ hai",
          relationText: {
            same: {
              badge: "Đồng hành",
              desc: `${firstName} và ${secondName} cùng bản chất, dễ đồng cảm và giữ nhịp ổn định nhưng đôi khi thiếu sự bù trừ.`,
            },
            a_generates_b: {
              badge: "Tương sinh",
              desc: `${firstName} sinh ${secondName} — hỗ trợ tự nhiên, dễ tiếp thêm năng lượng và thuận lợi khi phối hợp.`,
            },
            b_generates_a: {
              badge: "Được tương sinh",
              desc: `${secondName} sinh ${firstName} — ${firstName} nhận được sự nâng đỡ và bồi đắp từ ${secondName}.`,
            },
            a_controls_b: {
              badge: "Tương khắc",
              desc: `${firstName} khắc ${secondName} — dễ tạo sức ép hoặc lệch nhịp; nên dung hòa bằng tông màu/môi trường trung gian.`,
            },
            b_controls_a: {
              badge: "Bị tương khắc",
              desc: `${secondName} khắc ${firstName} — nên ưu tiên giữ nhịp bình tĩnh và bổ sung hành sinh cho ${firstName}.`,
            },
          },
        }
      : {
          season: "Season",
          direction: "Directions",
          numbers: "Numbers",
          relations: "Generation & control",
          generates: "Generates",
          generatedBy: "Supported by",
          controls: "Controls",
          controlledBy: "Controlled by",
          favorableColors: "Favorable colors",
          avoidColors: "Colors to limit",
          tipTitle: "Balance tip",
          checkerTitle: "Quick compatibility check",
          checkerA: "First element",
          checkerB: "Second element",
          relationText: {
            same: {
              badge: "Same element",
              desc: `${firstName} and ${secondName} share the same nature — steady understanding, though sometimes less complementary.`,
            },
            a_generates_b: {
              badge: "Supportive",
              desc: `${firstName} generates ${secondName} — a natural flow of support and momentum.`,
            },
            b_generates_a: {
              badge: "Supported",
              desc: `${secondName} generates ${firstName} — ${firstName} receives nourishment and steadiness from ${secondName}.`,
            },
            a_controls_b: {
              badge: "Tension",
              desc: `${firstName} controls ${secondName} — may create friction; balance with a bridging element or neutral space.`,
            },
            b_controls_a: {
              badge: "Challenged",
              desc: `${secondName} controls ${firstName} — favor calm pacing and lean on the element that supports ${firstName}.`,
            },
          },
        };

  const currentRelation = labels.relationText[relation];
  const isSupportive =
    relation === "same" ||
    relation === "a_generates_b" ||
    relation === "b_generates_a";

  return (
    <div className="grid gap-8 lg:grid-cols-[268px_minmax(0,1fr)] lg:items-start">
      <ElementsCategorySidebar />
      <div className="space-y-9">
        <header className="max-w-2xl space-y-2.5">
        <h1 className="font-serif text-3xl font-bold text-[var(--ink)]">
          {t.elements.title}
        </h1>
        <p className="text-[16px] leading-relaxed text-[var(--muted)]">
          {t.elements.subtitle}
        </p>
      </header>

      {/* Element selector tabs */}
      <div className="space-y-5">
        <div
          role="tablist"
          aria-label={t.elements.title}
          className="inline-flex flex-wrap gap-1 rounded-2xl bg-[var(--surface-muted)] p-1.5"
        >
          {ELEMENT_KEYS.map((key) => {
            const el = ELEMENTS_DATA[key];
            const active = key === selected;
            return (
              <button
                key={key}
                type="button"
                role="tab"
                aria-selected={active}
                onClick={() => setSelected(key)}
                className={`inline-flex cursor-pointer items-center gap-2 rounded-xl px-4 py-2 text-[14px] font-semibold transition-all ${
                  active
                    ? "bg-[var(--panel-body)] text-[var(--ink)] shadow-xs"
                    : "text-[var(--muted)] hover:text-[var(--ink)]"
                }`}
              >
                <span
                  className="h-2.5 w-2.5 rounded-full"
                  style={{ backgroundColor: el.colorVar }}
                />
                {el.name[locale]}
              </button>
            );
          })}
        </div>

        {/* Selected element details */}
        <section
          key={selected}
          className="animate-luck-panel overflow-hidden rounded-2xl border border-[var(--border)] bg-[var(--panel-body)]"
        >
          <div className="flex flex-col justify-between gap-2 border-b border-[var(--border)] bg-[var(--surface-muted)] px-6 py-4 sm:flex-row sm:items-center">
            <div className="flex items-center gap-3">
              <span
                className="h-3.5 w-3.5 rounded-full"
                style={{ backgroundColor: profile.colorVar }}
              />
              <h2 className="font-serif text-2xl font-bold text-[var(--ink)]">
                {profile.name[locale]}
              </h2>
            </div>
            <p className="text-[14px] text-[var(--muted)]">
              {profile.nature[locale]}
            </p>
          </div>

          <div className="grid gap-8 p-6 md:grid-cols-2">
            {/* Key attributes */}
            <div className="space-y-6">
              <dl className="divide-y divide-[var(--border)]">
                <div className="flex items-center justify-between py-2.5 text-[14px]">
                  <dt className="text-[var(--muted)]">{labels.season}</dt>
                  <dd className="font-semibold text-[var(--ink)]">
                    {profile.season[locale]}
                  </dd>
                </div>
                <div className="flex items-center justify-between py-2.5 text-[14px]">
                  <dt className="text-[var(--muted)]">{labels.direction}</dt>
                  <dd className="font-semibold text-[var(--ink)]">
                    {profile.directions[locale]}
                  </dd>
                </div>
                <div className="flex items-center justify-between py-2.5 text-[14px]">
                  <dt className="text-[var(--muted)]">{labels.numbers}</dt>
                  <dd className="font-semibold text-[var(--ink)]">
                    {profile.numbers}
                  </dd>
                </div>
              </dl>

              <div className="space-y-2.5">
                <p className="text-[14px] font-semibold text-[var(--ink)]">
                  {labels.favorableColors}
                </p>
                <div className="flex flex-wrap gap-2">
                  {profile.favorableColors.map((c) => (
                    <span
                      key={c.hex}
                      className="inline-flex items-center gap-2 rounded-full bg-[var(--surface-muted)] px-3 py-1.5 text-[13px] font-medium text-[var(--ink)]"
                    >
                      <span
                        className="h-3 w-3 rounded-full border border-black/10"
                        style={{ backgroundColor: c.hex }}
                      />
                      {c.label[locale]}
                    </span>
                  ))}
                </div>
              </div>

              <div className="space-y-2.5">
                <p className="text-[14px] font-semibold text-[var(--ink)]">
                  {labels.avoidColors}
                </p>
                <div className="flex flex-wrap gap-2">
                  {profile.avoidColors.map((c) => (
                    <span
                      key={c.hex}
                      className="inline-flex items-center gap-2 rounded-full bg-[var(--surface-muted)] px-3 py-1.5 text-[13px] font-medium text-[var(--muted)]"
                    >
                      <span
                        className="h-3 w-3 rounded-full border border-black/10"
                        style={{ backgroundColor: c.hex }}
                      />
                      {c.label[locale]}
                    </span>
                  ))}
                </div>
              </div>
            </div>

            {/* Relationships & tip */}
            <div className="space-y-6">
              <div>
                <p className="mb-1 text-[14px] font-semibold text-[var(--ink)]">
                  {labels.relations}
                </p>
                <dl className="divide-y divide-[var(--border)]">
                  {(
                    [
                      [labels.generates, profile.generates],
                      [labels.generatedBy, profile.generatedBy],
                      [labels.controls, profile.controls],
                      [labels.controlledBy, profile.controlledBy],
                    ] as const
                  ).map(([label, targetKey]) => (
                    <div
                      key={label}
                      className="flex items-center justify-between py-2.5 text-[14px]"
                    >
                      <dt className="text-[var(--muted)]">{label}</dt>
                      <dd className="inline-flex items-center gap-2 font-semibold text-[var(--ink)]">
                        <span
                          className="h-2.5 w-2.5 rounded-full"
                          style={{
                            backgroundColor: ELEMENTS_DATA[targetKey].colorVar,
                          }}
                        />
                        {ELEMENTS_DATA[targetKey].name[locale]}
                      </dd>
                    </div>
                  ))}
                </dl>
              </div>

              <div className="border-l-2 border-[var(--jade)] pl-4">
                <p className="text-[14px] font-semibold text-[var(--jade)]">
                  {labels.tipTitle}
                </p>
                <p className="mt-1 text-[14px] leading-relaxed text-[var(--muted)]">
                  {profile.tips[locale]}
                </p>
              </div>
            </div>
          </div>
        </section>
      </div>

      {/* Quick compatibility checker */}
      <section className="space-y-4 rounded-2xl border border-[var(--border)] bg-[var(--panel-body)] p-6">
        <h2 className="font-serif text-xl font-bold text-[var(--ink)]">
          {labels.checkerTitle}
        </h2>

        <div className="flex flex-wrap items-center gap-x-6 gap-y-4">
          <div className="flex items-center gap-3">
            <span className="text-[14px] font-medium text-[var(--muted)]">
              {labels.checkerA}
            </span>
            <Select
              value={first}
              onChange={(val) => setFirst(val as ElementKey)}
              ariaLabel={labels.checkerA}
              dotColor={ELEMENTS_DATA[first].colorVar}
              options={ELEMENT_KEYS.map((key) => ({
                value: key,
                label: ELEMENTS_DATA[key].name[locale],
              }))}
            />
          </div>

          <div className="flex items-center gap-3">
            <span className="text-[14px] font-medium text-[var(--muted)]">
              {labels.checkerB}
            </span>
            <Select
              value={second}
              onChange={(val) => setSecond(val as ElementKey)}
              ariaLabel={labels.checkerB}
              dotColor={ELEMENTS_DATA[second].colorVar}
              options={ELEMENT_KEYS.map((key) => ({
                value: key,
                label: ELEMENTS_DATA[key].name[locale],
              }))}
            />
          </div>
        </div>

        <div className="flex flex-col gap-2 rounded-xl bg-[var(--surface-muted)] p-4 sm:flex-row sm:items-center sm:gap-4">
          <span
            className={`inline-flex w-fit shrink-0 rounded-full px-3.5 py-1 text-[13px] font-semibold ${
              isSupportive
                ? "bg-[var(--jade-soft)] text-[var(--jade)]"
                : "bg-[var(--cinnabar)]/15 text-[var(--cinnabar)]"
            }`}
          >
            {currentRelation.badge}
          </span>
          <p className="text-[14px] leading-relaxed text-[var(--ink)]">
            {currentRelation.desc}
          </p>
        </div>
      </section>
      </div>
    </div>
  );
}
