// Avaliações reais do Google (texto copiado sem alterações).
// Para adicionar: copie o texto exatamente como está no Google.
// - quando: como aparece no Google na data em que foi copiado (revise de tempos em tempos)
// - moto: só preencha se o próprio cliente citou o modelo
// - foto: foto publicada pelo cliente junto da avaliação (em /public/avaliacoes/)

export const LINK_GOOGLE = `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(
  'Rota 406 Multimotos Florianópolis',
)}`

export const AVALIACOES = [
  {
    id: 'jean',
    nome: 'Jean Carlos Dias de Oliveira',
    nota: 5,
    quando: '3 meses atrás',
    moto: 'Honda CB 650R',
    foto: '/avaliacoes/jean-cb650r.webp',
    destaque: true,
    texto:
      'Comprei minha primeira moto de alta cilindrada com a Rota 406 motos e a experiência foi excelente! Fui muito bem atendido do início ao fim, com total transparência, atenção e profissionalismo.\nRealizei o sonho de sair com uma Honda\nCB 650R em excelente estado. A equipe tirou todas as minhas dúvidas e passou muita confiança durante a negociação.\nRecomendo a Rota 406 para quem procura motos de qualidade e um atendimento diferenciado.\nMuito obrigado por fazerem parte dessa conquista!',
  },
  {
    id: 'patricia',
    nome: 'Patricia Walker',
    nota: 5,
    quando: 'um mês atrás',
    moto: 'Honda Biz',
    foto: null,
    texto:
      'Excelente experiência! Fui muito bem atendida do início ao fim. O Idivan e o Paulo foram super atenciosos, educados, prestativos e profissionais. Me passaram confiança durante todo o processo da compra da minha Biz. É muito bom encontrar profissionais que realmente se preocupam com o cliente. Parabéns pelo atendimento e pela equipe! Recomendo de olhos fechados a Rota406 Multimotos!',
  },
  {
    id: 'giovani',
    nome: 'Giovani S. Gessner',
    nota: 5,
    quando: '2 anos atrás',
    moto: null,
    foto: '/avaliacoes/giovani-gsx-s750.webp',
    texto: 'Experiência de compra incrível! Ótimo atendimento e negociação justa, top demais',
  },
  {
    id: 'adam',
    nome: 'adam isidorio',
    nota: 5,
    quando: '6 meses atrás',
    moto: null,
    foto: null,
    texto:
      'Ótima experiência, atendimento nota 10.\nMelhor lugar para realizar seu sonho de comprar uma moto.\nChamei num dia e a moto estava comigo no outro dia.\nRecomendo de mais!!!',
  },
  {
    id: 'maria',
    nome: 'Maria Eduarda Ayres',
    nota: 5,
    quando: '3 semanas atrás',
    moto: null,
    foto: '/avaliacoes/maria-cg160.webp',
    texto: 'Excelente atendimento! Local de confiança e preço justo. Sucesso sempre! 🥳',
  },
]
