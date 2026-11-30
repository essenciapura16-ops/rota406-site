import { motion } from 'motion/react'
import { InstagramLogo, Key } from '@phosphor-icons/react'
import { linkInstagram } from '../data/loja.js'
import Reveal, { EASE_OUT } from './Reveal.jsx'
import MultiColor from './MultiColor.jsx'

const FOTOS = [
  { src: '/clientes/cliente-titan.jpg', w: 1125, h: 1523, moto: 'Honda CG 160 Titan', alt: 'Cliente segurando a chave da Honda CG 160 Titan vermelha, ao lado de um dos sócios, na frente da loja' },
  { src: '/clientes/cliente-bmw-gs.jpg', w: 1125, h: 1203, moto: 'BMW R 1200 GS', alt: 'Cliente ao lado de um dos sócios com a BMW R 1200 GS preta na frente da loja' },
  { src: '/clientes/cliente-cbr250r.jpg', w: 1110, h: 1600, moto: 'Honda CBR 250R', alt: 'Cliente fazendo sinal de positivo ao lado da Honda CBR 250R e de um dos sócios, na frente da loja' },
  { src: '/clientes/cliente-honda.jpg', w: 1125, h: 1400, moto: 'Honda', alt: 'Cliente e um dos sócios dentro da loja amarela, com a moto Honda entre os dois' },
]

export default function Clientes() {
  return (
    <section id="clientes" className="section clientes on-dark" aria-labelledby="clientes-title">
      <div className="container">
        <Reveal className="clientes-head">
          <span className="eyebrow">Clientes Rota 406</span>
          <h2 id="clientes-title" className="section-title display">
            Chave na mão, <MultiColor>sorriso</MultiColor> no rosto
          </h2>
          <p className="section-lead">
            Cada entrega é uma nova rota começando. Alguns dos clientes que já saíram rodando da Rota 406.
          </p>
        </Reveal>

        <div className="clientes-grid">
          {FOTOS.map((f, i) => (
            <motion.figure
              key={f.src}
              className="cliente-card"
              initial={{ opacity: 0, y: 50, rotate: 0 }}
              whileInView={{ opacity: 1, y: 0, rotate: i % 2 ? 1.5 : -1.5 }}
              whileHover={{ rotate: 0, y: -8, scale: 1.02 }}
              viewport={{ once: true, margin: '-60px' }}
              transition={{ duration: 0.7, ease: EASE_OUT, delay: (i % 2) * 0.12 }}
            >
              <img src={f.src} alt={f.alt} width={f.w} height={f.h} loading="lazy" decoding="async" />
              <figcaption>
                <Key size={18} weight="fill" aria-hidden="true" /> {f.moto}
              </figcaption>
            </motion.figure>
          ))}
        </div>

        <Reveal className="clientes-cta">
          <a className="btn btn-yellow btn-lg" href={linkInstagram} target="_blank" rel="noopener noreferrer">
            <InstagramLogo size={22} weight="bold" aria-hidden="true" /> Veja mais entregas no Instagram
          </a>
        </Reveal>
      </div>
    </section>
  )
}
