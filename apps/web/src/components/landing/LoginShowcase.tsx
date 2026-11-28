import { AnimatePresence, motion, useReducedMotion } from 'framer-motion'
import { useEffect, useState } from 'react'
import { clinic } from '../../config/clinic'
import { about, tagline } from '../../config/site'
import { Blob } from './Shapes'
import { asset } from '../../lib/asset'

function PatientAreaArt() {
  return (
    <div className="relative flex aspect-[1.6] items-center overflow-hidden rounded-3xl bg-fill p-8 text-white">
      <Blob className="absolute -top-16 -right-10 size-64 text-white/10" />
      <Blob className="absolute -bottom-24 left-1/4 size-56 text-white/5" />
      <p className="relative w-3/5 font-display text-3xl leading-tight font-medium xl:text-4xl">Seu acompanhamento sempre com você.</p>
      <img src={asset('/marca/foto.png')} alt="" className="absolute right-6 bottom-6 size-2/5 max-h-[60%] w-auto" />
    </div>
  )
}

function IdentityArt() {
  return (
    <div className="flex aspect-[1.6] flex-col items-center justify-center overflow-hidden rounded-3xl bg-brand-100 p-8 text-center">
      <img src={asset('/marca/logo.png')} alt="" className="w-3/5" />
      <p className="mt-4 max-w-sm font-display text-lg text-brand-900 italic">“{about.quote}”</p>
    </div>
  )
}

const slides = [
  { eyebrow: 'Área da paciente', title: 'Sua dieta, sua evolução e a próxima consulta em um só lugar.', Art: PatientAreaArt },
  { eyebrow: clinic.fullName, title: tagline, Art: IdentityArt },
]

/** Coluna de destaques ao lado do formulário de login. */
export function LoginShowcase() {
  const [index, setIndex] = useState(0)
  const reducedMotion = useReducedMotion()
  const { eyebrow, title, Art } = slides[index]

  useEffect(() => {
    if (reducedMotion) return
    const timer = setTimeout(() => setIndex((index + 1) % slides.length), 7000)
    return () => clearTimeout(timer)
  }, [index, reducedMotion])

  return (
    <aside aria-label="Destaques" className="hidden w-[38%] shrink-0 flex-col justify-center border-l border-line bg-surface px-10 xl:px-16 lg:flex">
      <AnimatePresence mode="wait">
        <motion.div key={index} initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -12 }} transition={{ duration: 0.35 }}>
          <p className="text-sm text-muted">{eyebrow}</p>
          <h2 className="mt-2 mb-5 text-2xl font-semibold tracking-tight">{title}</h2>
          <Art />
        </motion.div>
      </AnimatePresence>
      <div className="mt-3 flex justify-center">
        {slides.map((slide, position) => (
          <button
            key={slide.eyebrow}
            type="button"
            onClick={() => setIndex(position)}
            aria-label={`Mostrar destaque ${position + 1} de ${slides.length}`}
            aria-current={position === index}
            className="group inline-flex size-6 cursor-pointer items-center justify-center"
          >
            <span className={`h-1.5 rounded-full transition-all ${position === index ? 'w-5 bg-muted' : 'w-1.5 bg-line group-hover:bg-muted'}`} />
          </button>
        ))}
      </div>
    </aside>
  )
}
