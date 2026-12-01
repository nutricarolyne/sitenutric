import { timeAgo } from '@nutri/nucleo/dates'
import { whatsappLink } from '@nutri/nucleo/whatsapp'
import { MotionConfig, motion, useMotionValueEvent, useScroll } from 'framer-motion'
import { ArrowRight, AtSign, Camera, ChevronDown, Mail, MessageCircle, Phone, Salad, Smartphone, TrendingUp } from 'lucide-react'
import { useState, type ReactNode } from 'react'
import { Link } from 'react-router'
import { AppPhone } from '../components/landing/AppPhone'
import { GoogleReviews, useGoogleReviews } from '../components/landing/GoogleReviews'
import { Reveal } from '../components/landing/Reveal'
import { GoogleReviewsButton, MAX_REVIEWS, ReviewCard, reviewItemClass, reviewsGridClass, Stars } from '../components/landing/ReviewCard'
import { Blob, GoldLine, Leaf } from '../components/landing/Shapes'
import { buttonClass } from '../components/ui/Button'
import { ThemeToggle } from '../components/ui/ThemeToggle'
import { TextRoll } from '../components/ui/skiper-ui/skiper58'
import { clinic } from '../config/clinic'
import { about, careSteps, contact, faq, reviewsSummary, specialties, tagline, taglineHighlight, testimonials } from '../config/site'
import { cn } from '../lib/utils'
import { asset } from '../lib/asset'

const sections = [
  { id: 'sobre', label: 'Sobre' },
  { id: 'especialidades', label: 'Especialidades' },
  { id: 'atendimento', label: 'Atendimento' },
  { id: 'depoimentos', label: 'Depoimentos' },
  { id: 'app', label: 'App' },
  { id: 'duvidas', label: 'Dúvidas' },
]

const whatsapp = whatsappLink(contact.phone, contact.whatsappMessage)
const container = 'mx-auto w-full max-w-6xl px-4 md:px-8'
const [taglineBefore, taglineAfter] = tagline.split(taglineHighlight)

function ScheduleButton({ className = '', size = 'md' }: { className?: string; size?: 'md' | 'sm' }) {
  return (
    <a href={whatsapp} target="_blank" rel="noreferrer" className={cn(buttonClass('primary', size), 'rounded-full', className)}>
      <MessageCircle className="size-4" aria-hidden />
      Agendar consulta
    </a>
  )
}

function SectionTitle({ id, children, className = '' }: { id: string; children: ReactNode; className?: string }) {
  return (
    <h2 id={`${id}-titulo`} className={`font-display text-4xl font-medium tracking-tight text-brand-900 md:text-5xl ${className}`}>
      {children}
    </h2>
  )
}

function Header() {
  const { scrollY } = useScroll()
  const [scrolled, setScrolled] = useState(false)
  useMotionValueEvent(scrollY, 'change', (y) => setScrolled(y > 8))

  return (
    // Transparente no topo, para a mancha do fundo não ficar cortada por uma faixa.
    <header className={`sticky top-0 z-20 transition-colors duration-300 ${scrolled ? 'bg-canvas/90 shadow-[0_1px_0_var(--color-line)] backdrop-blur-md' : ''}`}>
      <div className={`${container} flex flex-wrap items-center justify-between gap-x-6 gap-y-1 py-3`}>
        <a href="#inicio" className="flex items-center gap-2.5">
          <img src={asset('/marca/logo.png')} alt="" className="h-8 w-auto" />
          <span className="font-display text-lg font-medium whitespace-nowrap text-brand-900">{clinic.fullName}</span>
        </a>

        <nav aria-label="Seções da página" className="order-last -mx-2 flex w-full gap-1 overflow-x-auto [scrollbar-width:none] lg:order-none lg:mx-0 lg:w-auto lg:overflow-visible">
          {sections.map(({ id, label }) => (
            <a key={id} href={`#${id}`} aria-label={label} className="shrink-0 rounded-lg px-2 py-1.5 text-sm font-medium text-muted transition-colors hover:text-brand-900">
              <TextRoll>{label}</TextRoll>
            </a>
          ))}
          {/* No celular o botão de agendar sai do cabeçalho e o link fica no menu. */}
          <a href="#agendar" className="shrink-0 rounded-lg px-2 py-1.5 text-sm font-semibold text-brand-700 sm:hidden">
            Agendar consulta
          </a>
        </nav>

        <div className="flex items-center gap-2">
          <ThemeToggle />
          <Link to="/login" className={cn(buttonClass('secondary', 'sm'), 'rounded-full')}>
            Fazer login
            <ArrowRight className="size-3.5" aria-hidden />
          </Link>
          <ScheduleButton size="sm" className="hidden sm:inline-flex" />
        </div>
      </div>
    </header>
  )
}

function Hero() {
  return (
    <section id="inicio" className={`${container} grid scroll-mt-28 items-center gap-10 pt-8 pb-16 md:pt-14 md:pb-24 lg:grid-cols-[minmax(0,1.1fr)_minmax(0,0.9fr)] lg:gap-14`}>
      <motion.div initial={{ opacity: 0, y: 18 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.7, ease: 'easeOut' }} className="min-w-0">
        <p className="text-sm font-semibold text-brand-700">Nutricionista da saúde da mulher</p>
        <h1 className="mt-4 font-display text-5xl leading-[1.08] font-medium tracking-tight text-balance text-brand-900 md:text-6xl lg:text-7xl">
          {taglineBefore}
          <em className="text-brand-700">{taglineHighlight}</em>
          {taglineAfter}
        </h1>
        <ul className="mt-6 flex flex-wrap gap-2">
          {specialties.map(({ title }) => (
            <li key={title} className="rounded-full bg-surface/70 px-3 py-1 text-sm text-muted ring-1 ring-line ring-inset">
              {title}
            </li>
          ))}
        </ul>
        <div className="mt-8 flex flex-wrap items-center gap-x-6 gap-y-3">
          <ScheduleButton className="h-12 px-7" />
          <a href="#atendimento" className="group inline-flex items-center gap-1.5 text-sm font-semibold text-brand-900">
            Como funciona o atendimento
            <ArrowRight className="size-4 transition-transform group-hover:translate-x-1" aria-hidden />
          </a>
        </div>
      </motion.div>

      <motion.div
        initial={{ opacity: 0, scale: 0.96 }}
        animate={{ opacity: 1, scale: 1 }}
        transition={{ duration: 0.9, ease: 'easeOut', delay: 0.1 }}
        className="relative mx-auto aspect-square w-full max-w-[26rem]"
      >
        <Blob className="absolute inset-0 size-full text-brand-300/70" />
        <GoldLine className="absolute inset-0 size-full scale-105 rotate-12 text-gold" />
        <Blob className="absolute -right-2 -bottom-3 size-1/3 text-sage/80" />
        <img src={asset('/marca/foto.png')} alt={`Foto de ${clinic.fullName}`} className="absolute inset-[9%] size-[82%]" />
        <p className="absolute right-0 bottom-[12%] flex items-center gap-2 rounded-full bg-surface px-4 py-2 text-sm font-semibold shadow-card">
          <Stars className="size-3.5" />
          {reviewsSummary.rating} no Google
        </p>
      </motion.div>
    </section>
  )
}

function About() {
  const [lead, ...paragraphs] = about.paragraphs

  return (
    <section id="sobre" aria-labelledby="sobre-titulo" className="scroll-mt-28 bg-surface py-16 md:py-24">
      <div className={`${container} grid items-center gap-10 lg:grid-cols-[minmax(0,5fr)_minmax(0,7fr)] lg:gap-16`}>
        <Reveal className="min-w-0">
          <img src={asset('/marca/logo.png')} alt="" className="mx-auto w-full max-w-md" />
          <blockquote className="mt-6 text-center font-display text-xl text-brand-700 italic">“{about.quote}”</blockquote>
        </Reveal>
        <Reveal delay={0.1} className="min-w-0">
          <SectionTitle id="sobre">Sobre</SectionTitle>
          <p className="mt-6 font-display text-2xl leading-snug text-ink md:text-3xl">{lead}</p>
          <div className="mt-5 grid gap-4 leading-relaxed text-muted">
            {paragraphs.map((paragraph) => (
              <p key={paragraph}>{paragraph}</p>
            ))}
          </div>
          <p className="mt-6 text-sm font-semibold">{clinic.fullName}</p>
        </Reveal>
      </div>
    </section>
  )
}

function Specialties() {
  const [main, ...others] = specialties

  return (
    <section id="especialidades" aria-labelledby="especialidades-titulo" className={`${container} scroll-mt-28 py-16 md:py-24`}>
      <Reveal>
        <SectionTitle id="especialidades">Especialidades</SectionTitle>
      </Reveal>
      <ul className="mt-10 grid grid-cols-[minmax(0,1fr)] gap-4 md:grid-cols-2 lg:grid-cols-3">
        <li className="md:col-span-2 lg:col-span-1 lg:row-span-2">
          <Reveal className="h-full">
            <div className="relative flex h-full min-h-56 flex-col overflow-hidden rounded-3xl bg-brand-100 p-7">
              <Leaf className="absolute -right-2 -bottom-4 h-44 w-auto text-brand-700/25" />
              <h3 className="font-display text-3xl font-medium text-brand-900">{main.title}</h3>
              <p className="relative mt-3 max-w-xs leading-relaxed">{main.description}</p>
            </div>
          </Reveal>
        </li>
        {others.map(({ title, description }, index) => (
          <li key={title}>
            <Reveal delay={0.05 * (index + 1)} className="h-full">
              <div className="h-full rounded-3xl bg-surface p-7 shadow-card transition-transform duration-300 hover:-translate-y-1">
                <h3 className="font-display text-2xl font-medium text-brand-900">{title}</h3>
                <p className="mt-2 text-sm leading-relaxed text-muted">{description}</p>
              </div>
            </Reveal>
          </li>
        ))}
      </ul>
    </section>
  )
}

function Care() {
  return (
    <section id="atendimento" aria-labelledby="atendimento-titulo" className="scroll-mt-28 bg-sage-soft py-16 md:py-24">
      <div className={container}>
        <Reveal>
          <SectionTitle id="atendimento">Atendimento</SectionTitle>
        </Reveal>
        <ol className="mt-10 grid grid-cols-[minmax(0,1fr)] lg:grid-cols-5">
          {careSteps.map(({ title, description }, index) => (
            <li key={title} className="group relative flex gap-4 pb-8 last:pb-0 lg:block lg:pr-6 lg:pb-0">
              <span aria-hidden className="absolute top-10 bottom-0 left-5 w-px bg-sage group-last:hidden lg:top-5 lg:right-0 lg:bottom-auto lg:left-10 lg:h-px lg:w-auto" />
              <Reveal delay={0.07 * index} className="contents lg:block">
                <span className="relative inline-flex size-10 shrink-0 items-center justify-center rounded-full bg-surface font-display text-lg font-medium lining-nums text-sage-ink">{index + 1}</span>
                <div className="min-w-0 lg:mt-4">
                  <h3 className="font-display text-xl font-medium text-brand-900">{title}</h3>
                  <p className="mt-1.5 text-sm leading-relaxed">{description}</p>
                </div>
              </Reveal>
            </li>
          ))}
        </ol>
      </div>
    </section>
  )
}

function Reviews() {
  const googleReviews = useGoogleReviews()

  return (
    <section id="depoimentos" aria-labelledby="depoimentos-titulo" className={`${container} scroll-mt-28 py-16 md:py-24`}>
      <Reveal className="mb-8">
        <SectionTitle id="depoimentos">Depoimentos</SectionTitle>
      </Reveal>
      {googleReviews ? (
        <GoogleReviews data={googleReviews} fallbackUrl={contact.reviewsUrl} />
      ) : (
        <>
          <p className="mb-6 flex flex-wrap items-center gap-x-3 gap-y-1">
            <span className="font-display text-3xl font-medium lining-nums tabular-nums">{reviewsSummary.rating}</span>
            <Stars />
            <span className="text-sm text-muted">{reviewsSummary.count} no Google</span>
          </p>
          <ul className={reviewsGridClass}>
            {testimonials.slice(0, MAX_REVIEWS).map(({ author, text, photo, month }) => (
              <li key={author} className={reviewItemClass(Math.min(testimonials.length, MAX_REVIEWS))}>
                <ReviewCard author={author} text={text} photo={photo} when={timeAgo(month)} />
              </li>
            ))}
          </ul>
          <div className="mt-8 text-center">
            <GoogleReviewsButton href={contact.reviewsUrl} label={`Ver todas as ${reviewsSummary.count} no Google`} rating={reviewsSummary.rating} />
          </div>
        </>
      )}
      <p className="mt-4 text-center text-xs text-muted">Os resultados podem não ocorrer da mesma forma para todas as pessoas.</p>
    </section>
  )
}

const appFeatures = [
  { icon: Salad, text: 'Sua dieta sempre à mão' },
  { icon: Camera, text: 'Diário com foto do prato' },
  { icon: TrendingUp, text: 'Evolução de peso e medidas' },
]

function AppDownload() {
  return (
    <section id="app" aria-labelledby="app-titulo" className={`${container} scroll-mt-28 pb-16 md:pb-24`}>
      <Reveal>
        <div className="relative grid items-center gap-10 overflow-hidden rounded-[2rem] bg-brand-50 p-8 ring-1 ring-brand-100 ring-inset md:p-14 lg:grid-cols-[minmax(0,1.2fr)_auto]">
          <Blob className="absolute -right-24 -bottom-32 size-96 text-brand-100" />
          <div className="relative min-w-0">
            <p className="text-sm font-semibold text-brand-700">Para pacientes</p>
            <SectionTitle id="app" className="mt-2">
              Baixe seu app
            </SectionTitle>
            <p className="mt-4 max-w-lg text-lg">Acompanhe sua dieta, registre suas refeições e veja sua evolução direto no celular. É grátis e instala em menos de um minuto.</p>
            <ul className="mt-6 grid gap-2.5">
              {appFeatures.map(({ icon: Icon, text }) => (
                <li key={text} className="flex items-center gap-3 text-sm font-semibold">
                  <span className="inline-flex size-8 items-center justify-center rounded-lg bg-surface text-brand-700 shadow-card">
                    <Icon className="size-4" aria-hidden />
                  </span>
                  {text}
                </li>
              ))}
            </ul>
            <div className="mt-8 flex flex-wrap gap-3">
              <Link to="/app/android" className={cn(buttonClass('primary'), 'h-14 rounded-2xl px-6')}>
                <Smartphone className="size-5" aria-hidden />
                <span className="text-left leading-tight">
                  <span className="block text-[11px] font-medium text-white/75">Baixar para</span>
                  <span className="block text-base">Android</span>
                </span>
              </Link>
              <Link to="/app/iphone" className={cn(buttonClass('primary'), 'h-14 rounded-2xl px-6')}>
                <Smartphone className="size-5" aria-hidden />
                <span className="text-left leading-tight">
                  <span className="block text-[11px] font-medium text-white/75">Baixar para</span>
                  <span className="block text-base">iPhone</span>
                </span>
              </Link>
            </div>
          </div>
          <AppPhone className="relative hidden rotate-3 sm:block" />
        </div>
      </Reveal>
    </section>
  )
}

function Faq() {
  return (
    <section id="duvidas" aria-labelledby="duvidas-titulo" className="scroll-mt-28 bg-surface py-16 md:py-24">
      <div className={`${container} grid gap-8 lg:grid-cols-[minmax(0,4fr)_minmax(0,8fr)] lg:gap-16`}>
        <Reveal>
          <SectionTitle id="duvidas">Dúvidas</SectionTitle>
        </Reveal>
        <Reveal delay={0.1} className="min-w-0">
          <div className="border-t border-line">
            {faq.map(({ question, answer }) => (
              <details key={question} className="group border-b border-line">
                <summary className="flex cursor-pointer list-none items-center justify-between gap-4 py-5 font-semibold transition-colors hover:text-brand-700 [&::-webkit-details-marker]:hidden">
                  {question}
                  <ChevronDown className="size-4 shrink-0 text-brand-700 transition-transform group-open:rotate-180" aria-hidden />
                </summary>
                <p className="max-w-2xl pb-5 text-sm leading-relaxed text-muted">{answer}</p>
              </details>
            ))}
          </div>
        </Reveal>
      </div>
    </section>
  )
}

function Schedule() {
  return (
    <section id="agendar" aria-labelledby="agendar-titulo" className={`${container} scroll-mt-28 py-16 md:py-24`}>
      <Reveal>
        <div className="relative grid gap-8 overflow-hidden rounded-[2rem] bg-fill p-8 text-white md:p-14 lg:grid-cols-[minmax(0,1.3fr)_minmax(0,1fr)] lg:items-end">
          <Blob className="absolute -top-16 -right-12 size-64 text-white/5" />
          <Blob className="absolute -bottom-20 -left-16 size-56 text-white/5" />
          <div className="relative min-w-0">
            <h2 id="agendar-titulo" className="font-display text-4xl font-medium tracking-tight md:text-5xl">
              Agendar consulta
            </h2>
            <p className="mt-4 max-w-lg text-lg text-white/85">Me chame no WhatsApp para ver os horários disponíveis. Vou adorar te conhecer.</p>
            <a href={whatsapp} target="_blank" rel="noreferrer" className={cn(buttonClass('lime'), 'mt-7 h-12 rounded-full px-7')}>
              <MessageCircle className="size-4" aria-hidden />
              Chamar no WhatsApp
            </a>
          </div>
          <ul className="relative grid min-w-0 gap-3 text-sm text-white/85">
            <li className="flex items-center gap-2.5">
              <Phone className="size-4 shrink-0" aria-hidden />
              {contact.phone}
            </li>
            <li>
              <a href={`mailto:${contact.email}`} className="flex items-center gap-2.5 break-all hover:text-white hover:underline">
                <Mail className="size-4 shrink-0" aria-hidden />
                {contact.email}
              </a>
            </li>
            <li>
              <a href={`https://www.instagram.com/${contact.instagram}/`} target="_blank" rel="noreferrer" className="flex items-center gap-2.5 hover:text-white hover:underline">
                <AtSign className="size-4 shrink-0" aria-hidden />
                {contact.instagram}
              </a>
            </li>
          </ul>
        </div>
      </Reveal>
    </section>
  )
}

export function LandingPage() {
  return (
    <MotionConfig reducedMotion="user">
      <div className="landing-page relative min-h-dvh overflow-x-clip">
        <Blob className="pointer-events-none absolute -top-40 -left-40 size-[28rem] text-brand-300/40" />
        <Header />
        <main className="relative">
          <Hero />
          <About />
          <Specialties />
          <Care />
          <Reviews />
          <AppDownload />
          <Faq />
          <Schedule />
        </main>
        <footer className={`${container} flex flex-wrap items-center justify-between gap-x-6 gap-y-2 pb-8 text-xs text-muted`}>
          <span>{clinic.fullName} · Nutricionista</span>
          <Link to="/app" className="hover:text-ink hover:underline">
            Baixe o app
          </Link>
          <a href="https://skiper-ui.com" target="_blank" rel="noreferrer" className="hover:text-ink hover:underline">
            Efeitos do menu: Skiper UI
          </a>
        </footer>
      </div>
    </MotionConfig>
  )
}
