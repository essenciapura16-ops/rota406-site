// Dados da loja — edite aqui e o site inteiro atualiza.
export const LOJA = {
  nome: 'Rota 406 Multimotos',
  slogan: 'A moto que você confia para a aventura que você merece',
  whatsapp: '5548984955102', // somente números, com DDI 55
  whatsappExibicao: '(48) 98495-5102',
  instagram: 'rota406motos',
  endereco: 'Rodovia João Gualberto Soares, 5041',
  bairro: 'Rio Vermelho, Florianópolis - SC',
  cep: '88060-000',
  horarios: [
    { dias: 'Segunda a sexta', horas: '08h às 20h' },
    { dias: 'Sábado', horas: '08h às 17h' },
  ],
}

/** Monta um link seguro do WhatsApp (texto sempre codificado). */
export function linkWhatsApp(mensagem = '') {
  const texto = String(mensagem).slice(0, 1000)
  return `https://wa.me/${LOJA.whatsapp}?text=${encodeURIComponent(texto)}`
}

export const linkInstagram = `https://www.instagram.com/${LOJA.instagram}/`

export const linkMapa = `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(
  `${LOJA.endereco}, ${LOJA.bairro}, ${LOJA.cep}`,
)}`

export const embedMapa = `https://www.google.com/maps?q=${encodeURIComponent(
  `${LOJA.nome}, ${LOJA.endereco} - ${LOJA.bairro}, ${LOJA.cep}`,
)}&z=16&hl=pt-BR&output=embed`
