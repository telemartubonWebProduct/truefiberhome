import type { Metadata } from "next";
import Link from "next/link";
import ContactSection from "@/src/app/home/components/contact-section";
import { lineSupport } from "@/src/context/line-path";
import { prisma } from "@/src/lib/prisma";
import { absoluteUrl } from "@/src/lib/site";
import BroadbandPromotionsClient from "./BroadbandPromotionsClient";

const BROADBAND_FAQ = [
  {
    q: "แพ็กเกจเน็ตบ้านทรูแต่ละโปรต่างกันอย่างไร",
    a: "ต่างกันที่ความเร็ว ระยะสัญญา และของที่ได้ เช่น เราเตอร์ WiFi 6 กล่องดูหนัง กล้อง CCTV หรือ Mesh WiFi รายละเอียดของแต่ละโปรอยู่บนการ์ดแพ็กเกจและในตารางสรุปราคา",
  },
  {
    q: "ราคาแพ็กเกจในหน้านี้เป็นราคาล่าสุดไหม",
    a: "ราคาดึงจากระบบหลังบ้านของทีมงานและอัปเดตบนหน้านี้ภายในไม่กี่นาทีหลังมีการแก้ไข ก่อนสมัครเจ้าหน้าที่จะยืนยันแพ็กเกจและราคากับคุณอีกครั้ง",
  },
  {
    q: "สมัครแพ็กเกจเน็ตบ้านทรูต้องทำอย่างไร",
    a: "เลือกแพ็กเกจที่สนใจ แล้วกดเช็กพื้นที่หรือทัก LINE เพื่อส่งตำแหน่งบ้าน เจ้าหน้าที่ตรวจคู่สายตามที่อยู่จริง แจ้งผล และนัดวันติดตั้ง",
  },
];

export const metadata: Metadata = {
  // Search Console: "แพ็กเกจ wifi", "แพ็กเกจเน็ตบ้านทรู ราคา" and "true fiber package" reach this page.
  title: "โปรเน็ตบ้านทรู แพ็กเกจ WiFi ไฟเบอร์ ราคาล่าสุด",
  description:
    "เทียบแพ็กเกจเน็ตบ้านทรู (True Fiber) ทุกโปร ความเร็ว ราคาต่อเดือน สัญญา และของที่ได้ เช่น เราเตอร์ WiFi 6 กล่องดูหนัง กล้อง CCTV และ Mesh WiFi เช็กพื้นที่ติดตั้งและสมัครกับตัวแทนที่ได้รับการแต่งตั้ง",
  alternates: { canonical: "/broadband" },
  openGraph: {
    title: "โปรเน็ตบ้านทรู แพ็กเกจ WiFi ไฟเบอร์ ราคาล่าสุด | True Fiber Home",
    description:
      "รวมแพ็กเกจเน็ตบ้านทรู ราคาและสิทธิพิเศษล่าสุด เช็กพื้นที่และสมัครได้ทันที ",
    url: "/broadband",
    type: "website",
  },
};

type PromotionItem = {
  id: string;
  type: string;
  categoryName: string | null;
  name: string;
  price: number;
  priceNote: string | null;
  speed: string | null;
  validity: string | null;
  imageUrl: string | null;
  promoBadge: string | null;
  perks: unknown;
  details: unknown;
  buyUrl: string | null;
  status: boolean;
  displayOrder: number;
};

type BenefitItem = {
  label: string;
  imageUrl: string | null;
};

function getBenefitItems(value: unknown): BenefitItem[] {
  const items: BenefitItem[] = [];

  if (Array.isArray(value)) {
    value.forEach((item) => {
      if (typeof item === "string") {
        const label = item.trim();
        if (label) items.push({ label, imageUrl: null });
        return;
      }

      if (item && typeof item === "object" && !Array.isArray(item)) {
        const data = item as Record<string, unknown>;
        const labelRaw = data.text ?? data.label ?? data.title ?? data.name;
        const imageRaw = data.imageUrl ?? data.image;
        const label = typeof labelRaw === "string" ? labelRaw.trim() : "";
        const imageUrl =
          typeof imageRaw === "string" && imageRaw.trim() ? imageRaw.trim() : null;
        if (label) items.push({ label, imageUrl });
      }
    });
    return items;
  }

  if (typeof value === "string") {
    value
      .split(",")
      .map((item) => item.trim())
      .filter(Boolean)
      .forEach((label) => items.push({ label, imageUrl: null }));
  }

  return items;
}

export const revalidate = 60;

export default async function BroadbandPage() {
  const promotionDelegate = (prisma as any).promotion;
  const promotions: PromotionItem[] = promotionDelegate
    ? await promotionDelegate.findMany({
        where: { status: true, type: "broadband" },
        orderBy: { displayOrder: "asc" },
      })
    : [];

  const promotionCards = promotions.map((promotion) => {
    const perks = getBenefitItems(promotion.perks);
    const details = getBenefitItems(promotion.details);

    return {
      id: promotion.id,
      categoryName: promotion.categoryName,
      name: promotion.name,
      price: promotion.price,
      priceNote: promotion.priceNote,
      speed: promotion.speed,
      validity: promotion.validity,
      imageUrl: promotion.imageUrl,
      promoBadge: promotion.promoBadge,
      buyUrl: promotion.buyUrl,
      benefitItems: perks.length > 0 ? perks : details,
    };
  });

  const categories = Array.from(
    new Set(
      promotions.flatMap((promotion) =>
        promotion.categoryName
          ? promotion.categoryName
              .split(",")
              .map((category) => category.trim())
              .filter(Boolean)
          : []
      )
    )
  );

  const pageUrl = absoluteUrl("/broadband");
  const lowest = promotions.length > 0 ? Math.min(...promotions.map((item) => item.price)) : null;

  const jsonLd = [
    {
      "@context": "https://schema.org",
      "@type": "ItemList",
      name: "แพ็กเกจเน็ตบ้านทรู",
      numberOfItems: promotions.length,
      itemListElement: promotions.map((promotion, index) => ({
        "@type": "ListItem",
        position: index + 1,
        name: promotion.name,
        url: pageUrl,
      })),
    },
    {
      "@context": "https://schema.org",
      "@type": "FAQPage",
      mainEntity: BROADBAND_FAQ.map((item) => ({
        "@type": "Question",
        name: item.q,
        acceptedAnswer: { "@type": "Answer", text: item.a },
      })),
    },
    {
      "@context": "https://schema.org",
      "@type": "BreadcrumbList",
      itemListElement: [
        { "@type": "ListItem", position: 1, name: "หน้าแรก", item: absoluteUrl("/") },
        { "@type": "ListItem", position: 2, name: "โปรเน็ตบ้านทรู", item: pageUrl },
      ],
    },
  ];

  return (
    <div className="min-h-screen bg-[#f7f9fc] pb-20 pt-24">
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }}
      />

      <section className="mx-auto max-w-[1240px] px-4 sm:px-6">
        <div className="mb-8 text-center">
          <h1 className="text-3xl font-black leading-tight text-slate-950 md:text-4xl">
            โปรเน็ตบ้านทรู แพ็กเกจ WiFi ไฟเบอร์ ราคาล่าสุด
          </h1>
          <p className="mx-auto mt-3 max-w-2xl text-sm leading-6 text-slate-600 md:text-base">
            {lowest !== null
              ? `เทียบแพ็กเกจเน็ตบ้านทรู (True Fiber) ${promotions.length} โปร เริ่ม ${lowest.toLocaleString("th-TH")} บาทต่อเดือน `
              : "เทียบแพ็กเกจเน็ตบ้านทรู (True Fiber) "}
            ทั้งความเร็ว ราคา สัญญา และของที่ได้ พร้อมเช็กพื้นที่ติดตั้งกับทีมงานได้ทันที
          </p>
        </div>

        <div className="mb-5 flex items-center justify-between gap-4">
          <h2 className="text-xl font-black text-slate-900 md:text-2xl">
            โปรเน็ตบ้านและแพ็กเกจแนะนำ
          </h2>
          <span className="shrink-0 rounded-full border border-slate-300 bg-white px-3 py-1 text-xs font-bold text-slate-700">
            {promotions.length} รายการ
          </span>
        </div>

        {promotions.length === 0 ? (
          <div className="rounded-lg border border-slate-200 bg-white p-8 text-center shadow-sm">
            <p className="text-slate-600">
              ขณะนี้ยังไม่มีโปรโมชันที่เปิดรับสมัคร กรุณาตรวจสอบอีกครั้งภายหลัง
            </p>
            <Link
              href={lineSupport}
              className="mt-4 inline-flex rounded-lg bg-[#2864dc] px-5 py-2.5 font-semibold text-white transition-colors hover:bg-[#1649bd]"
            >
              ติดต่อเจ้าหน้าที่
            </Link>
          </div>
        ) : (
          <BroadbandPromotionsClient
            promotions={promotionCards}
            categories={categories}
            defaultContactUrl={lineSupport}
          />
        )}
      </section>

      {promotions.length > 0 && (
        <section className="mx-auto mt-14 max-w-[1240px] px-4 sm:px-6" aria-labelledby="bb-price-table">
          <h2 id="bb-price-table" className="text-xl font-black text-slate-900 md:text-2xl">
            สรุปราคาแพ็กเกจเน็ตบ้านทรู
          </h2>
          <div className="mt-4 overflow-x-auto rounded-lg border border-slate-200 bg-white shadow-sm">
            <table className="w-full min-w-[520px] text-left text-sm text-slate-700">
              <thead className="bg-slate-50 text-slate-900">
                <tr>
                  <th scope="col" className="px-4 py-3 font-bold">แพ็กเกจ</th>
                  <th scope="col" className="px-4 py-3 font-bold">ความเร็ว</th>
                  <th scope="col" className="px-4 py-3 font-bold">ราคาต่อเดือน</th>
                  <th scope="col" className="px-4 py-3 font-bold">สัญญา</th>
                </tr>
              </thead>
              <tbody>
                {promotions.map((promotion) => (
                  <tr key={promotion.id} className="border-t border-slate-100">
                    <td className="px-4 py-3 font-semibold text-slate-900">{promotion.name}</td>
                    <td className="px-4 py-3">{promotion.speed || "-"}</td>
                    <td className="px-4 py-3">{promotion.price.toLocaleString("th-TH")} บาท</td>
                    <td className="px-4 py-3">{promotion.validity || "-"}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
          <p className="mt-3 text-sm text-slate-600">
            ยังเลือกไม่ได้? อ่าน{" "}
            <Link href="/guides/500-vs-1000-mbps" className="font-semibold text-[#2864dc] underline">
              500 กับ 1000 Mbps เลือกอันไหนดี
            </Link>{" "}
            หรือ{" "}
            <Link href="/guides/true-gigatex-fiber-router" className="font-semibold text-[#2864dc] underline">
              รู้จักเราเตอร์ True Gigatex Fiber
            </Link>{" "}
            และดู{" "}
            <Link href="/areas" className="font-semibold text-[#2864dc] underline">
              พื้นที่ให้บริการทั้ง 77 จังหวัด
            </Link>
          </p>
          <p className="mt-2 text-sm text-slate-600">
            ก่อนสมัคร อ่าน{" "}
            <Link href="/guides/home-internet-install-cost" className="font-semibold text-[#2864dc] underline">
              ติดเน็ตบ้านมีค่าใช้จ่ายอะไรบ้าง
            </Link>{" "}
            <Link href="/guides/home-internet-contract-explained" className="font-semibold text-[#2864dc] underline">
              สัญญา 12 และ 24 เดือนต่างกันอย่างไร
            </Link>{" "}
            และ{" "}
            <Link href="/guides/true-online-signup-documents" className="font-semibold text-[#2864dc] underline">
              เอกสารที่ใช้สมัครเน็ตบ้านทรู
            </Link>
          </p>
        </section>
      )}

      <section className="mx-auto mt-14 max-w-[880px] px-4 sm:px-6" aria-labelledby="bb-faq">
        <h2 id="bb-faq" className="text-xl font-black text-slate-900 md:text-2xl">
          คำถามเรื่องแพ็กเกจเน็ตบ้านทรู
        </h2>
        <div className="mt-4 space-y-3">
          {BROADBAND_FAQ.map((item) => (
            <details key={item.q} className="rounded-lg border border-slate-200 bg-white p-4 shadow-sm">
              <summary className="cursor-pointer font-bold text-slate-900">{item.q}</summary>
              <p className="mt-2 text-sm leading-6 text-slate-700">{item.a}</p>
            </details>
          ))}
        </div>
      </section>

      <ContactSection
        sectionId="broadband-contact-section"
        content={{
          title: "ติดต่อและสมัครบริการ",
          subtitle: "เลือกช่องทางที่สะดวก ทีมงานพร้อมแนะนำแพ็กเกจที่เหมาะกับคุณ",
          isActive: true,
        }}
      />
    </div>
  );
}
