import { motion } from 'motion/react'
import Reveal, { staggerChild, staggerParent } from './Reveal.jsx'
import Marquee from './Marquee.jsx'

const PASSOS = [
  { titulo: 'Escolha', texto: 'Navegue pelo estoque ou conte para a gente qual moto você procura.' },
  { titulo: 'Negocie', texto: 'Chame no WhatsApp, simule o financiamento e avalie sua moto na troca.' },
  { titulo: 'Acelere', texto: 'Documentação resolvida, moto revisada e chave na mão. Bora rodar!' },
]

export default function ComoComprar() {
  return (
    <>
      <div style={{ overflow: 'hidden', background: 'var(--ink)', padding: '12px 0' }}>
        <Marquee alt reverse items={['Bora rodar', 'Rota 406', 'Multimotos', 'Florianópolis', 'Rio Vermelho']} />
      </div>
      <section id="como-comprar" className="section" aria-labelledby="como-title">
        <div className="container">
          <Reveal>
            <span className="eyebrow">Como comprar</span>
            <h2 id="como-title" className="section-title display">
              3 passos até a <span className="italic">sua moto</span>
            </h2>
          </Reveal>
          <motion.ol
            className="steps"
            variants={staggerParent}
            initial="hidden"
            whileInView="show"
            viewport={{ once: true, margin: '-80px' }}
            style={{ padding: 0, listStyle: 'none' }}
          >
            {PASSOS.map((p, i) => (
              <motion.li key={p.titulo} className="step" variants={staggerChild} whileHover={{ rotate: i % 2 ? 1 : -1 }}>
                <span className="step-n" aria-hidden="true">{i + 1}</span>
                <h3>{p.titulo}</h3>
                <p>{p.texto}</p>
              </motion.li>
            ))}
          </motion.ol>
        </div>
      </section>
    </>
  )
}
