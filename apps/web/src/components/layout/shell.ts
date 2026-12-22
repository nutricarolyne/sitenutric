// Classes da moldura dos painéis (nutricionista e admin), num lugar só para os dois ficarem iguais.

/** Menu lateral do computador. */
export const sidebarClass = 'fixed inset-y-0 left-0 hidden w-72 flex-col border-r border-line/70 bg-sidebar px-4 pt-6 pb-4 md:flex'

/** Título de grupo do menu lateral. O primeiro grupo não tem espaço em cima. */
export function sideSectionClass(first = true) {
  return `px-3 pb-1.5 text-[11px] font-bold tracking-[0.08em] text-muted/80 uppercase ${first ? '' : 'pt-5'}`
}

/** Item do menu lateral. O ativo vira um cartão claro com o ícone na cor da marca. */
export function sideLinkClass(isActive: boolean) {
  return `group relative flex items-center gap-3 rounded-xl px-3 py-2.5 text-sm font-semibold transition-colors ${
    isActive
      ? 'active bg-surface text-ink shadow-card before:absolute before:top-2.5 before:bottom-2.5 before:-left-4 before:w-1 before:rounded-r-full before:bg-brand-700'
      : 'text-muted hover:bg-surface/60 hover:text-ink'
  }`
}

/** Ícone do item do menu lateral. */
export const sideIconClass = 'size-[18px] shrink-0 text-muted transition-colors group-hover:text-ink group-[.active]:text-brand-700'

/** Contador ao lado de um item do menu. */
export const sideCountClass = 'inline-flex min-w-5 items-center justify-center rounded-full bg-fill px-1.5 text-[11px] leading-5 font-bold text-white'

/** Barra do topo: fica presa ao rolar, com fundo translúcido. */
export const topbarClass =
  'sticky top-0 z-20 -mx-4 mb-6 flex items-center justify-between gap-4 border-b border-line/60 bg-canvas/85 px-4 pt-[calc(0.75rem+env(safe-area-inset-top))] pb-3 backdrop-blur-md md:-mx-8 md:px-8'

/** Barra de baixo do celular. */
export const mobileNavClass = 'barra-inferior fixed inset-x-0 bottom-0 z-20 grid border-t border-line/70 bg-surface/95 px-1 pt-1.5 pb-[calc(0.5rem+env(safe-area-inset-bottom))] backdrop-blur-md md:hidden'

/** Item da barra do celular: o ativo ganha uma pílula atrás do ícone. */
export function mobileLinkClass(isActive: boolean) {
  return `group relative flex flex-col items-center gap-1 py-1 text-[10px] font-semibold ${isActive ? 'active text-brand-900' : 'text-muted'}`
}

/** Pílula atrás do ícone da barra do celular. */
export const mobileIconWrapClass = 'inline-flex h-7 w-12 items-center justify-center rounded-full transition-colors group-[.active]:bg-brand-100'
