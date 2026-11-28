// As cores de cada paleta ficam em src/index.css. Aqui só o nome e as amostras da tela de Aparência.

export type PaletteId = 'rose' | 'salvia' | 'lavanda' | 'terracota'

export const palettes: { id: PaletteId; label: string; description: string; swatches: string[] }[] = [
  { id: 'rose', label: 'Rosé', description: 'Cores do papel timbrado da Carolyne.', swatches: ['#6f3340', '#a14d5a', '#f6dfd8', '#f9f2ec'] },
  { id: 'salvia', label: 'Sálvia', description: 'Verde suave, mais calmo.', swatches: ['#3d5636', '#4f6b45', '#dfe7d6', '#f2f4ee'] },
  { id: 'lavanda', label: 'Lavanda', description: 'Lilás delicado.', swatches: ['#4f3a7d', '#6c4fa3', '#e5dcf2', '#f5f2f8'] },
  { id: 'terracota', label: 'Terracota', description: 'Tons de barro, mais quentes.', swatches: ['#7a3c1d', '#a2522c', '#f5dccb', '#f8f1ea'] },
]
