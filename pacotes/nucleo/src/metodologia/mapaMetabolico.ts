// Sistemas e sintomas do Mapa Metabólico, como no Excel da Carolyne.
export const metabolicSystems: { id: string; title: string; symptoms: string[] }[] = [
  {
    id: 'cabeca',
    title: 'Cabeça e cognição',
    symptoms: ['Dor de cabeça', 'Enxaqueca', 'Tontura', 'Sensação de desmaio', 'Confusão mental', 'Falhas de memória', 'Dificuldade de concentração', 'Insônia', 'Sono não reparador', 'Acorda cansada'],
  },
  {
    id: 'olhos',
    title: 'Olhos',
    symptoms: ['Lacrimejamento', 'Coceira', 'Vermelhidão', 'Sensibilidade à luz', 'Visão borrada', 'Bolsas abaixo dos olhos', 'Inchaço ocular', 'Olhos secos'],
  },
  { id: 'ouvidos', title: 'Ouvidos', symptoms: ['Coceira', 'Dor', 'Zumbido', 'Ouvido tampado', 'Tontura associada'] },
  {
    id: 'nariz',
    title: 'Nariz e seios da face',
    symptoms: ['Congestão nasal', 'Coriza', 'Espirros', 'Sinusite', 'Rinite', 'Coceira nasal', 'Excesso de muco'],
  },
  {
    id: 'boca',
    title: 'Boca e garganta',
    symptoms: ['Mau hálito', 'Aftas', 'Boca seca', 'Língua esbranquiçada', 'Rouquidão', 'Dor de garganta', 'Pigarro'],
  },
  {
    id: 'digestivo',
    title: 'Sistema digestivo',
    symptoms: ['Azia', 'Refluxo', 'Náusea', 'Arrotos', 'Distensão abdominal', 'Gases', 'Dor abdominal', 'Estômago pesado', 'Constipação', 'Diarreia', 'Fezes mal formadas'],
  },
  {
    id: 'cardio',
    title: 'Cardiovascular',
    symptoms: ['Palpitações', 'Taquicardia', 'Pressão baixa', 'Pressão alta', 'Falta de ar', 'Extremidades frias', 'Inchaço pernas/pés'],
  },
  {
    id: 'articulacoes',
    title: 'Articulações e músculos',
    symptoms: ['Dor articular', 'Rigidez', 'Fraqueza muscular', 'Cãibras', 'Dor muscular', 'Recuperação lenta'],
  },
  {
    id: 'pele',
    title: 'Pele, cabelo e unhas',
    symptoms: ['Acne', 'Oleosidade', 'Pele seca', 'Coceira', 'Dermatite', 'Eczema', 'Queda de cabelo', 'Afinamento capilar', 'Unhas fracas'],
  },
  {
    id: 'energia',
    title: 'Energia e metabolismo',
    symptoms: ['Fadiga', 'Sonolência diurna', 'Baixa disposição', 'Dificuldade para acordar', 'Exaustão'],
  },
  {
    id: 'emocional',
    title: 'Emocional',
    symptoms: ['Ansiedade', 'Irritabilidade', 'Humor deprimido', 'Estresse', 'Compulsão alimentar', 'Oscilações de humor', 'Baixa autoestima'],
  },
  {
    id: 'glicemico',
    title: 'Controle glicêmico',
    symptoms: ['Fome excessiva', 'Vontade de doce', 'Tremores', 'Irritabilidade sem comer', 'Dor de cabeça ao atrasar refeição', 'Sonolência após refeições', 'Belisca frequentemente'],
  },
  {
    id: 'hormonal',
    title: 'Hormonal feminino',
    symptoms: ['TPM intensa', 'Irritabilidade pré-menstrual', 'Ansiedade pré-menstrual', 'Mastalgia', 'Retenção hídrica', 'Cólicas intensas', 'Ciclo irregular'],
  },
]

export const symptomKey = (systemId: string, symptom: string) => `mapa.${systemId}.${symptom}`
export const symptomNoteKey = (systemId: string, symptom: string) => `mapa.${systemId}.${symptom}.obs`
