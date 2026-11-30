import { Clock, MapPin, NavigationArrow, WhatsappLogo } from '@phosphor-icons/react'
import { LOJA, embedMapa, linkMapa, linkWhatsApp } from '../data/loja.js'
import Reveal from './Reveal.jsx'

export default function Localizacao() {
  return (
    <section id="contato" className="section" aria-labelledby="contato-title">
      <div className="container">
        <Reveal>
          <span className="eyebrow">Visite a loja</span>
          <h2 id="contato-title" className="section-title display">
            Vem tomar um <span className="italic">café com a gente</span>
          </h2>
        </Reveal>

        <div className="local-grid">
          <Reveal className="local-card on-dark">
            <div className="local-item">
              <MapPin size={26} weight="fill" aria-hidden="true" />
              <div>
                <strong>Endereço</strong>
                <address style={{ fontStyle: 'normal' }}>
                  {LOJA.endereco}<br />{LOJA.bairro}<br />CEP {LOJA.cep}
                </address>
              </div>
            </div>
            <div className="local-item">
              <Clock size={26} weight="fill" aria-hidden="true" />
              <div style={{ flex: 1 }}>
                <strong>Horário</strong>
                <div className="hours">
                  {LOJA.horarios.map((h) => (
                    <div key={h.dias}><span>{h.dias}</span><b>{h.horas}</b></div>
                  ))}
                </div>
              </div>
            </div>
            <div className="local-item">
              <WhatsappLogo size={26} weight="fill" aria-hidden="true" />
              <div>
                <strong>WhatsApp</strong>
                <a href={linkWhatsApp('Olá! Vim pelo site da Rota 406.')} target="_blank" rel="noopener noreferrer">
                  {LOJA.whatsappExibicao}
                </a>
              </div>
            </div>
            <a className="btn btn-yellow btn-lg" href={linkMapa} target="_blank" rel="noopener noreferrer">
              <NavigationArrow size={20} weight="fill" aria-hidden="true" /> Como chegar
            </a>
          </Reveal>

          <Reveal className="map-wrap" delay={0.1}>
            {/* loading="lazy": o mapa só baixa quando o visitante chega perto desta seção */}
            <iframe
              title="Mapa da loja Rota 406 Multimotos"
              src={embedMapa}
              loading="lazy"
              referrerPolicy="no-referrer-when-downgrade"
              sandbox="allow-scripts allow-same-origin allow-popups allow-popups-to-escape-sandbox"
            />
          </Reveal>
        </div>
      </div>
    </section>
  )
}
