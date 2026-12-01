import { useRef } from 'react'
import { motion, useScroll } from 'motion/react'
import { Handshake, InstagramLogo, Quotes, RoadHorizon, SealCheck, Star } from '@phosphor-icons/react'
import { linkInstagram } from '../data/loja.js'
import Reveal, { EASE_OUT } from './Reveal.jsx'
import MultiColor from './MultiColor.jsx'
import AntesDepois from './AntesDepois.jsx'

// Fonte: post de apresentação da loja no Instagram (25/04/2024)
const POST = 'https://www.instagram.com/p/C6MMM_DLsLX/'

const MARCOS = [
  {
    Icon: Handshake,
    quando: 'O começo',
    titulo: 'Dois amigos, um sonho',
    texto: 'A Rota 406 foi idealizada e criada por dois amigos que tinham um sonho e foram atrás dos objetivos.',
  },
  {
    Icon: RoadHorizon,
    quando: 'Abril de 2024',
    titulo: 'A nova loja do norte da ilha',
    texto: 'A loja abre as portas no bairro Rio Vermelho, em Florianópolis: motos usadas e seminovas, com mais facilidade na hora de comprar.',
  },
  {
    Icon: Star,
    quando: 'Hoje',
    titulo: 'Nota 5,0 no Google',
    texto: 'Agora também com motos 0km, além das seminovas. Clientes que viraram amigos, avaliações nota máxima e milhares de seguidores acompanhando cada moto nova.',
  },
]

const VALORES = ['Seriedade', 'Honestidade', 'Facilidade na compra']

export default function Historia() {
  const linhaRef = useRef(null)
  const { scrollYProgress: pLinha } = useScroll({ target: linhaRef, offset: ['start 80%', 'end 60%'] })

  return (
    <section id="historia" className="section historia" aria-labelledby="historia-title">
      <div className="container historia-grid">
        <Reveal className="historia-media">
          <div className="historia-frame">
            <img
              src="/historia/rota406-inicio.jpg"
              alt="Os dois sócios fundadores da Rota 406 na primeira loja, de paredes amarelas, ao lado das primeiras motos"
              width="1350"
              height="1687"
              loading="lazy"
              decoding="async"
            />
          </div>
          <motion.div
            className="historia-sticker"
            initial={{ scale: 0, rotate: -30 }}
            whileInView={{ scale: 1, rotate: -8 }}
            viewport={{ once: true }}
            transition={{ type: 'spring', stiffness: 260, damping: 14, delay: 0.3 }}
            aria-hidden="true"
          >
            <span>Desde</span>
            <strong>2024</strong>
          </motion.div>
          <a className="historia-fonte" href={POST} target="_blank" rel="noopener noreferrer">
            <InstagramLogo size={16} weight="bold" aria-hidden="true" /> Post de abertura, abril de 2024
          </a>
        </Reveal>

        <div>
          <Reveal>
            <h2 id="historia-title" className="section-title display">
              Como tudo <MultiColor>começou</MultiColor>
            </h2>
          </Reveal>

          <Reveal delay={0.1}>
            <blockquote className="historia-quote">
              <Quotes size={40} weight="fill" aria-hidden="true" />
              <p>
                Nosso foco é construir uma empresa sólida, que trabalha com seriedade e honestidade,
                trazendo mais facilidade na compra de motos usadas e seminovas.
              </p>
              <footer>Rota 406, no post de abertura da loja</footer>
            </blockquote>
          </Reveal>

          <ol ref={linhaRef} className="timeline">
            <motion.span className="timeline-line" style={{ scaleY: pLinha }} aria-hidden="true" />
            {MARCOS.map(({ Icon, quando, titulo, texto }, i) => (
              <motion.li
                key={titulo}
                className="timeline-item"
                initial={{ opacity: 0, x: 40 }}
                whileInView={{ opacity: 1, x: 0 }}
                viewport={{ once: true, margin: '-80px' }}
                transition={{ duration: 0.6, ease: EASE_OUT, delay: i * 0.1 }}
              >
                <span className="timeline-dot" aria-hidden="true"><Icon size={22} weight="bold" /></span>
                <span className="timeline-when">{quando}</span>
                <h3>{titulo}</h3>
                <p>{texto}</p>
              </motion.li>
            ))}
          </ol>

          <Reveal className="valores" delay={0.1}>
            {VALORES.map((v) => (
              <span key={v} className="valor"><SealCheck size={18} weight="fill" aria-hidden="true" /> {v}</span>
            ))}
          </Reveal>

          <Reveal className="historia-cta" delay={0.15}>
            <p>Obrigado a todos que apoiam e ajudam a divulgar nosso trabalho.</p>
            <a className="btn btn-ghost" href={linkInstagram} target="_blank" rel="noopener noreferrer">
              <InstagramLogo size={20} weight="bold" aria-hidden="true" /> Acompanhe a rota
            </a>
          </Reveal>
        </div>
      </div>

      <div className="container antes-depois">
        <Reveal className="antes-depois-texto">
          <span className="eyebrow">Antes e agora</span>
          <h3 className="display antes-depois-title">
            De onde a gente <MultiColor>saiu</MultiColor> para onde a gente chegou
          </h3>
          <p>
            A Rota 406 começou num ponto pequeno, com as motos expostas na frente da loja, sob a tenda.
            Hoje a loja tem showroom próprio, coberto e iluminado, no Rio Vermelho, em Florianópolis.
          </p>
        </Reveal>
        <AntesDepois
          antes={{
            src: '/historia/loja-antes.jpg',
            w: 1500,
            h: 2000,
            alt: 'A primeira loja da Rota 406: fachada pequena, bandeira da loja e motos com balões expostas sob uma tenda na frente',
            legenda: 'A primeira loja, com as motos expostas na frente',
          }}
          depois={{
            src: '/historia/loja-agora.webp',
            w: 1572,
            h: 1001,
            alt: 'A loja atual da Rota 406: fachada preta com letreiros "Revenda de motos multimarcas" e "Quer vender sua moto?", motos expostas nos decks de madeira e o showroom ao fundo',
            legenda: 'A loja atual, com fachada nova e dois showrooms',
          }}
        />
      </div>
    </section>
  )
}
