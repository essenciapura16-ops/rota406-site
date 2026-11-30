import { motion } from 'motion/react'
import { ArrowsLeftRight, CurrencyCircleDollar, SealCheck, Tag } from '@phosphor-icons/react'
import Reveal, { staggerChild, staggerParent } from './Reveal.jsx'

const ITENS = [
  { Icon: Tag, titulo: 'Abaixo da FIPE', texto: 'Ofertas toda semana com preço abaixo da tabela FIPE. Negociação direta, sem enrolação.' },
  { Icon: SealCheck, titulo: 'Procedência', texto: 'Documentação verificada e histórico conferido antes de a moto entrar no estoque.' },
  { Icon: CurrencyCircleDollar, titulo: 'Financiamento', texto: 'Simulamos com os principais bancos e buscamos a parcela que cabe no seu bolso.' },
  { Icon: ArrowsLeftRight, titulo: 'Aceitamos troca', texto: 'Sua moto usada entra como parte do pagamento. Avaliação rápida e justa.' },
]

export default function Vantagens() {
  return (
    <section id="vantagens" className="section on-dark" aria-labelledby="vantagens-title">
      <div className="container">
        <Reveal>
          <span className="eyebrow text-yellow">Por que a Rota 406</span>
          <h2 id="vantagens-title" className="section-title display">
            Moto boa, <span className="italic text-yellow">negócio melhor</span>
          </h2>
          <p className="section-lead">Somos uma revenda multimarcas de motos 0km e seminovas, feita por quem vive de moto. Você compra com segurança e sai rodando.</p>
        </Reveal>

        <motion.ul
          className="vantagens-grid"
          variants={staggerParent}
          initial="hidden"
          whileInView="show"
          viewport={{ once: true, margin: '-80px' }}
        >
          {ITENS.map(({ Icon, titulo, texto }, i) => (
            <motion.li key={titulo} className="v-card" variants={staggerChild} whileHover={{ y: -6 }}>
              <span className="v-num" aria-hidden="true">0{i + 1}</span>
              <motion.div className="v-icon" whileHover={{ rotate: -8, scale: 1.08 }}>
                <Icon size={32} weight="bold" aria-hidden="true" />
              </motion.div>
              <h3>{titulo}</h3>
              <p>{texto}</p>
            </motion.li>
          ))}
        </motion.ul>
      </div>
    </section>
  )
}
