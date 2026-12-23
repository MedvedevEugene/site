"use client";
import { useEffect, useRef, useState, type FormEvent } from "react";
import Link from "next/link";
import Image from "next/image";
import { SITE } from "@/lib/constants";
import { HELP_LINKS, TOOL_LINKS } from "@/lib/navigation";
import { buildFullPhoneNumber } from "@/lib/phone-format";
import { DEFAULT_PHONE_COUNTRY } from "@/lib/phone-countries";
import {
  getPhoneCountryByIso,
  PhoneCountryInput,
} from "@/components/forms/PhoneCountryInput";
import styles from "./ContactFooterSection.module.css";

function FooterLeadForm() {
  const [status, setStatus] = useState<"idle" | "sending" | "sent" | "error">(
    "idle",
  );
  const [phone, setPhone] = useState("");
  const [country, setCountry] = useState(DEFAULT_PHONE_COUNTRY.iso);
  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (status === "sending") return;
    const data = new FormData(event.currentTarget);
    setStatus("sending");
    try {
      const response = await fetch("/api/contact", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          type: "lead",
          source: "footer",
          name: data.get("name"),
          email: data.get("email"),
          phone: buildFullPhoneNumber(getPhoneCountryByIso(country), phone),
          metadata: {
            privacyConsent: true,
            marketingConsent: data.get("marketingConsent") === "on",
          },
        }),
      });
      if (!response.ok) throw new Error("Contact request failed");
      setStatus("sent");
    } catch {
      setStatus("error");
    }
  }
  if (status === "sent")
    return <p role="status">Спасибо! Мы свяжемся с вами в ближайшее время.</p>;
  return (
    <form className={styles.form} onSubmit={submit}>
      <input
        name="name"
        autoComplete="name"
        aria-label="Имя"
        placeholder="Имя"
        required
      />
      <PhoneCountryInput
        value={phone}
        onChange={setPhone}
        countryIso={country}
        onCountryChange={setCountry}
        inputName="phone"
        className={styles.phoneField}
        required
      />
      <input
        name="email"
        type="email"
        autoComplete="email"
        aria-label="Почта"
        placeholder="Почта"
      />
      <button type="submit" disabled={status === "sending"}>
        {status === "sending" ? "Отправляем…" : "Отправить заявку"}
      </button>
      <label className={styles.consent}>
        <input name="privacyConsent" type="checkbox" required />
        <span>
          Я согласен с <Link href="/privacy">политикой конфиденциальности</Link>
        </span>
      </label>
      <label className={styles.consent}>
        <input name="marketingConsent" type="checkbox" />
        <span>
          Я даю согласие на получение новостей, полезных материалов, рекламных
          предложений
        </span>
      </label>
      {status === "error" && (
        <p role="alert">
          Не удалось отправить заявку. Попробуйте ещё раз или позвоните нам.
        </p>
      )}
    </form>
  );
}
function FooterLinks({ title, links, className, mobileOpen = false, mobileTitle }: { title: string; mobileTitle?: string; links: ReadonlyArray<{ label: string; href: string }>; className: string; mobileOpen?: boolean }) {
  const ref = useRef<HTMLDetailsElement>(null);
  useEffect(() => {
    const media = window.matchMedia("(min-width:768px)");
    const update = () => { if (ref.current) ref.current.open = media.matches || mobileOpen; };
    update(); media.addEventListener("change", update);
    return () => media.removeEventListener("change", update);
  }, [mobileOpen]);
  return <details ref={ref} className={`${styles.linkGroup} ${className}`} open><summary>{mobileTitle ? <><span className={styles.desktopTitle}>{title}</span><span className={styles.mobileTitle}>{mobileTitle}</span></> : title}<span className={styles.chevron} aria-hidden="true">▾</span></summary><nav aria-label={title}>{links.map(link=><Link href={link.href} key={link.label}>{link.label}</Link>)}</nav></details>;
}
export function ContactFooterSection() {
  return <footer className={styles.footer} id="contacts"><div className={styles.inner}>
    <section className={styles.lead} aria-labelledby="footer-lead-heading"><div><h2 id="footer-lead-heading">Не знаете, с чего начать?<br/>Поможем подобрать формат.</h2><p>Оставьте контакты — ответим в течение дня, поможем выбрать формат (личная терапия, группы, обучение, бизнес-курс), сориентируем по расписанию и стоимости.</p></div><FooterLeadForm/></section>
    <div className={styles.grid}>
      <div className={styles.brand}><Link href="/"><Image src="/images/site/tild3934-3966-4163-a230-616634613964__logo-white.svg" alt={`${SITE.name} — ${SITE.fullName}`} width={908} height={223}/></Link><p>Обучение системным расстановкам,<br/>психологическая помощь<br/>и практические инструменты<br/>для личных и профессиональных запросов</p>
        <a className={styles.license} href="https://islod.obrnadzor.gov.ru/view/39855" target="_blank" rel="noopener noreferrer"><Image src="/images/coat-of-arms.svg" width="36" height="40" alt="" /><span>Государственная лицензия</span><span aria-hidden="true">↗</span></a>
      </div>
      <div className={styles.educationColumn}>
      <FooterLinks title="Обучение" className={styles.education} links={[{label:"Базовый курс по расстановкам",href:"/base-cource"},{label:"Бизнес-курс",href:"/business-cource"}]}/>
      <FooterLinks title="Онлайн-сервисы" className={styles.tools} links={TOOL_LINKS.slice(1)}/>
      </div>
      <div className={styles.helpColumn}>
      <FooterLinks title="Психологическая помощь" className={styles.help} links={HELP_LINKS.slice(1)}/>
      <FooterLinks title="Институт" mobileTitle="Об институте" className={styles.institute} mobileOpen links={[{label:"Специалисты",href:"/specialists"},{label:"Календарь мероприятий",href:"/timetable"},{label:"Блог",href:"/blog"}]}/>
      </div>
      <div className={styles.contacts}><h3>Контакты</h3><div className={styles.contactGrid}>
        <div><small>Звоните нам</small><a href={`tel:${SITE.phone.replace(/[\s()-]/g,"")}`}>{SITE.phoneDisplay}</a></div>
        <div><small>Пишите нам</small><div className={styles.socials}><span aria-label="VK"><Image src="/images/site/tild6131-3963-4562-a538-303632663636__color.svg" alt="VK" width={32} height={32}/></span><a href="https://t.me/katrinskul" target="_blank" rel="noopener noreferrer" aria-label="Написать в Telegram"><Image src="/images/site/tild6161-6231-4365-b061-653139623038__color.svg" alt="Telegram" width={32} height={32}/></a><span aria-label="MAX"><Image src="/images/forms/contact-methods/max.svg" alt="MAX" width={32} height={32}/></span></div></div>
        <div><small>Наша почта</small><a className={styles.email} href="mailto:lifeinstitute@yandex.ru">lifeinstitute@yandex.ru</a></div>
        <div>Пн–Вс<br/>с 09:00 до 21:00<br/>по Москве</div>
      </div></div>
    </div>
    <div className={styles.legal}>
      <p>© АНО «ИЖСИЗ», {new Date().getFullYear()}</p>
      <div><a href="https://lifeinstitute.ru/information-about-the-educational-organization" target="_blank" rel="noopener noreferrer">Сведения об образовательной организации</a><span>Согласие на обработку персональных данных с помощью сервиса «Яндекс.Метрика»</span><Link href="/privacy">Политика в отношении обработки персональных данных</Link></div>
      <div><p>Государственный контроль (надзор) в сфере образования: <a href="https://www.mos.ru/donm/" target="_blank" rel="noopener noreferrer">Департамент образования и науки города Москвы</a>, <a href="https://obrnadzor.gov.ru/" target="_blank" rel="noopener noreferrer">Федеральная служба по надзору в сфере образования и науки</a></p><span>Информация о правилах использования материала</span></div>
      <p>Автономная некоммерческая организация «Институт жизненных систем<br/>и имплицитного знания» (АНО «ИЖСИЗ»)<br/>ИНН 7751368714 ОГРН 1257700351820</p>
    </div>
  </div></footer>;
}
