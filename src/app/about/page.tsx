import type { Metadata } from "next";
import Link from "next/link";
import { contactInfo } from "@/src/data/contact";
import { absoluteUrl, formatPhone, telHref } from "@/src/lib/site";
import { getSitePhones } from "@/src/lib/site-phones";

export const revalidate = 300;

const COMPANY = "บริษัท เทเลมาร์ท คอมมิวนิเคชั่น จำกัด";

export const metadata: Metadata = {
  title: "เกี่ยวกับเรา เทเลมาร์ท คอมมิวนิเคชั่น ตัวแทนจำหน่ายทรูออนไลน์",
  description: `True Fiber Home ดำเนินการโดย ${COMPANY} ตัวแทนจำหน่ายทรูออนไลน์ที่ได้รับการแต่งตั้ง รับเช็กพื้นที่และสมัครเน็ตบ้านทรู พร้อมช่องทางติดต่อที่ตรวจสอบได้`,
  alternates: { canonical: "/about" },
};

const facebook = contactInfo.socialLinks.find((link) => link.label === "Facebook")?.href;

export default async function AboutPage() {
  const phones = await getSitePhones();

  const jsonLd = {
    "@context": "https://schema.org",
    "@type": "AboutPage",
    url: absoluteUrl("/about"),
    mainEntity: {
      "@type": "Organization",
      name: "True Fiber Home",
      legalName: COMPANY,
      url: absoluteUrl("/"),
      email: contactInfo.email,
      telephone: phones,
      sameAs: facebook ? [facebook] : undefined,
    },
  };

  return (
    <div className="mx-auto max-w-5xl px-4 py-24 text-slate-800">
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd).replace(/</g, "\\u003c") }}
      />
      <h1 className="text-3xl font-bold text-slate-900">เกี่ยวกับ True Fiber Home</h1>
      <p className="mt-4 leading-7 text-slate-700">
        True Fiber Home เป็นเว็บไซต์ของ {COMPANY} ตัวแทนจำหน่ายทรูออนไลน์ที่ได้รับการแต่งตั้ง
        เรารับเช็กพื้นที่ แนะนำแพ็กเกจ และรับสมัครเน็ตบ้านทรู รวมถึงซิมมือถือและงานติดตั้งโซล่าเซลล์
      </p>

      <section className="mt-10 space-y-4">
        <h2 className="text-xl font-semibold text-slate-900">ตัวแทนจำหน่ายทำอะไร</h2>
        <p className="leading-7 text-slate-700">
          แพ็กเกจ ราคา และสัญญาใช้บริการเป็นของทรูออนไลน์ เราไม่ได้ตั้งราคาเอง
          สิ่งที่เราทำคือช่วยให้การสมัครจบได้ในการคุยครั้งเดียว
        </p>
        <ul className="list-disc space-y-2 pl-6 text-slate-700">
          <li>เช็กคู่สายจากตำแหน่งบ้านจริง และบอกตรง ๆ เมื่อพื้นที่ยังติดตั้งไม่ได้</li>
          <li>เทียบแพ็กเกจให้ตามจำนวนคนและการใช้งานในบ้าน</li>
          <li>แจ้งยอดที่ต้องจ่ายทั้งหมดก่อนยืนยัน และประสานนัดวันช่างเข้าติดตั้ง</li>
        </ul>
        <p className="leading-7 text-slate-700">
          ดู{" "}
          <Link href="/broadband" className="font-semibold underline">
            โปรเน็ตบ้านทรูและราคาล่าสุด
          </Link>{" "}
          <Link href="/areas" className="font-semibold underline">
            พื้นที่ให้บริการ 77 จังหวัด
          </Link>{" "}
          และ{" "}
          <Link href="/guides" className="font-semibold underline">
            คู่มือก่อนติดเน็ตบ้าน
          </Link>
        </p>
      </section>

      <section className="mt-10 space-y-4">
        <h2 className="text-xl font-semibold text-slate-900">ช่องทางติดต่อ</h2>
        <ul className="space-y-2 text-slate-700">
          {phones.map((phone) => (
            <li key={phone}>
              โทรศัพท์{" "}
              <a href={telHref(phone)} className="font-semibold underline">
                {formatPhone(phone)}
              </a>
            </li>
          ))}
          <li>
            อีเมล{" "}
            <a href={`mailto:${contactInfo.email}`} className="font-semibold underline">
              {contactInfo.email}
            </a>
          </li>
          {facebook && (
            <li>
              <a href={facebook} className="font-semibold underline" rel="noopener noreferrer" target="_blank">
                เพจ Facebook
              </a>
            </li>
          )}
        </ul>
      </section>

      <section className="mt-10 space-y-4">
        <h2 className="text-xl font-semibold text-slate-900">สิ่งที่เราให้ความสำคัญ</h2>
        <ul className="list-disc space-y-2 pl-6 text-slate-700">
          <li>ให้ข้อมูลแพ็กเกจและเงื่อนไขอย่างตรงไปตรงมา</li>
          <li>ไม่ขอข้อมูลส่วนบุคคลเกินความจำเป็น</li>
          <li>ดูแลหลังการขายและให้คำแนะนำอย่างต่อเนื่อง</li>
        </ul>
        <p className="leading-7 text-slate-700">
          ก่อนส่งเอกสารหรือชำระเงิน ตรวจสอบโดเมนเว็บไซต์และช่องทางติดต่อได้จากหน้า{" "}
          <Link href="/anti-phishing" className="font-semibold underline">
            ป้องกันการแอบอ้าง
          </Link>
        </p>
      </section>
    </div>
  );
}
