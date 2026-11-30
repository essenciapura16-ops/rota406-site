import { motion } from 'motion/react'
import { InstagramLogo, MapPin, WhatsappLogo } from '@phosphor-icons/react'
import { LOJA, linkInstagram, linkMapa, linkWhatsApp } from '../data/loja.js'

export default function Footer() {
  const ano = new Date().getFullYear()
  return (
    <footer className="footer on-dark">
      <div className="container">
        <motion.p
          className="footer-big"
          aria-hidden="true"
          initial={{ opacity: 0, x: -60 }}
          whileInView={{ opacity: 1, x: 0 }}
          viewport={{ once: true }}
          transition={{ duration: 0.8, ease: [0.22, 1, 0.36, 1] }}
        >
          Bora rodar.
        </motion.p>
        <div className="footer-grid">
          <div>
            <img src="/logo-rota406.png" alt="Rota 406 Multimotos" className="footer-logo" width="648" height="385" loading="lazy" />
            <h4>{LOJA.nome}</h4>
            <p style={{ maxWidth: '40ch' }}>{LOJA.slogan}. Motos 0km e seminovas multimarcas em Florianópolis - SC.</p>
          </div>
          <div>
            <h4>Contato</h4>
            <ul>
              <li><a href={linkWhatsApp('Olá! Vim pelo site da Rota 406.')} target="_blank" rel="noopener noreferrer"><WhatsappLogo size={18} weight="fill" aria-hidden="true" /> {LOJA.whatsappExibicao}</a></li>
              <li><a href={linkInstagram} target="_blank" rel="noopener noreferrer"><InstagramLogo size={18} weight="bold" aria-hidden="true" /> @{LOJA.instagram}</a></li>
              <li><a href={linkMapa} target="_blank" rel="noopener noreferrer"><MapPin size={18} weight="fill" aria-hidden="true" /> Rio Vermelho, Florianópolis</a></li>
            </ul>
          </div>
          <div>
            <h4>Navegue</h4>
            <ul>
              <li><a href="#estoque">Estoque</a></li>
              <li><a href="#financiamento">Financiamento</a></li>
              <li><a href="#contato">Localização</a></li>
            </ul>
          </div>
        </div>
        <div className="footer-bottom">
          <span>© {ano} {LOJA.nome}. Todos os direitos reservados.</span>
          <span>Fotos e preços sujeitos a alteração sem aviso prévio.</span>
        </div>
      </div>
    </footer>
  )
}
