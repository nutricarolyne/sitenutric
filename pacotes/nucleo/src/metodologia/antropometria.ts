// Campos de antropometria da ficha, no modelo de atendimento da Carolyne.
export interface AntropoField {
  key: string
  label: string
}

export const antropoSections: { title: string; fields: AntropoField[] }[] = [
  {
    title: 'Avaliação antropométrica',
    fields: [
      { key: 'peso', label: 'Peso (kg)' },
      { key: 'altura', label: 'Altura (m)' },
    ],
  },
  {
    title: 'Bioimpedância',
    fields: [
      { key: 'gordura', label: '% Gordura corporal' },
      { key: 'musculo', label: '% Músculo esquelético' },
      { key: 'visceral', label: 'Gordura visceral' },
      { key: 'tmb', label: 'TMB' },
      { key: 'idadeCorporal', label: 'Idade corporal' },
      { key: 'massaLivre', label: 'Massa livre de gordura' },
      { key: 'agua', label: 'Água corporal (%)' },
      { key: 'ossea', label: 'Massa óssea' },
    ],
  },
  {
    title: 'Circunferências',
    fields: [
      { key: 'pescoco', label: 'Pescoço' },
      { key: 'ombros', label: 'Ombros' },
      { key: 'torax', label: 'Tórax' },
      { key: 'bracoRelaxado', label: 'Braço relaxado' },
      { key: 'bracoContraido', label: 'Braço contraído' },
      { key: 'antebraco', label: 'Antebraço' },
      { key: 'punho', label: 'Punho' },
      { key: 'cinturaMinima', label: 'Cintura mínima' },
      { key: 'cinturaUmbilical', label: 'Cintura umbilical' },
      { key: 'abdomen', label: 'Abdômen' },
      { key: 'quadril', label: 'Quadril' },
      { key: 'coxaProximal', label: 'Coxa proximal' },
      { key: 'coxaMedia', label: 'Coxa média' },
      { key: 'coxaDistal', label: 'Coxa distal' },
      { key: 'joelho', label: 'Joelho' },
      { key: 'panturrilha', label: 'Panturrilha' },
    ],
  },
  {
    title: 'Pregas cutâneas',
    fields: [
      { key: 'pregaTricipital', label: 'Tricipital' },
      { key: 'pregaBicipital', label: 'Bicipital' },
      { key: 'pregaSubescapular', label: 'Subescapular' },
      { key: 'pregaAxilar', label: 'Axilar média' },
      { key: 'pregaPeitoral', label: 'Peitoral' },
      { key: 'pregaSuprailiaca', label: 'Supra-ilíaca' },
      { key: 'pregaAbdominal', label: 'Abdominal' },
      { key: 'pregaCoxa', label: 'Coxa' },
      { key: 'pregaPanturrilha', label: 'Panturrilha' },
    ],
  },
  {
    title: 'Meta',
    fields: [{ key: 'pesoDesejado', label: 'Peso desejado' }],
  },
]
