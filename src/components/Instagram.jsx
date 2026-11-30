import { motion } from 'motion/react'
import { InstagramLogo } from '@phosphor-icons/react'
import { linkInstagram } from '../data/loja.js'
import Reveal from './Reveal.jsx'

export default function Instagram() {
  return (
    <section className="section" style={{ paddingBottom: 0 }} aria-labelledby="insta-title">
      <div className="container">
        <Reveal className="insta">
          <motion.div
            className="insta-avatar"
            animate={{ rotate: [0, 4, -4, 0] }}
            transition={{ duration: 6, repeat: Infinity, ease: 'easeInOut' }}
          >
            <span className="insta-avatar-inner">
              <img src="/logo-rota406.png" alt="" width="648" height="385" loading="lazy" />
            </span>
          </motion.div>
          <div>
            <span className="eyebrow">@rota406motos</span>
            <h2 id="insta-title">Estoque novo primeiro no Insta</h2>
            <p className="insta-stats">
              <span><b>3.699</b> seguidores</span>
              <span>Ofertas e novidades toda semana</span>
            </p>
          </div>
          <motion.a
            className="btn btn-primary btn-lg"
            href={linkInstagram}
            target="_blank"
            rel="noopener noreferrer"
            whileHover={{ scale: 1.04 }}
            whileTap={{ scale: 0.97 }}
          >
            <InstagramLogo size={22} weight="bold" aria-hidden="true" /> Seguir no Instagram
          </motion.a>
        </Reveal>
      </div>
    </section>
  )
}
