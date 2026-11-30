import { useId, useRef, useState } from 'react'
import { AnimatePresence, motion } from 'motion/react'
import {
  ArrowsLeftRight, CheckCircle, Clock, CurrencyCircleDollar, PaperPlaneTilt, ShieldCheck, WarningCircle,
} from '@phosphor-icons/react'
import { linkWhatsApp } from '../data/loja.js'
import Reveal from './Reveal.jsx'

// Remove caracteres de controle e limita o tamanho de cada campo.
const limpar = (v, max) => String(v ?? '').replace(/[\u0000-\u001F\u007F<>]/g, ' ').trim().slice(0, max)
const somenteDigitos = (v) => String(v ?? '').replace(/\D/g, '')

function mascaraTelefone(v) {
  const d = somenteDigitos(v).slice(0, 11)
  if (d.length <= 2) return d
  if (d.length <= 7) return `(${d.slice(0, 2)}) ${d.slice(2)}`
  return `(${d.slice(0, 2)}) ${d.slice(2, 7)}-${d.slice(7)}`
}

const VALIDAR = {
  nome: (v) => (limpar(v, 80).length < 3 ? 'Informe seu nome (mínimo 3 letras).' : ''),
  telefone: (v) => (somenteDigitos(v).length < 10 ? 'Informe um telefone com DDD, ex.: (48) 99999-9999.' : ''),
  moto: (v) => (limpar(v, 80).length < 2 ? 'Diga qual moto você procura.' : ''),
  consentimento: (v) => (!v ? 'É preciso autorizar o contato para enviar.' : ''),
}

export default function Financiamento() {
  const uid = useId()
  const formRef = useRef(null)
  const [dados, setDados] = useState({ nome: '', telefone: '', moto: '', entrada: '', troca: 'nao', mensagem: '', consentimento: false, site: '' })
  const [erros, setErros] = useState({})
  const [tocado, setTocado] = useState({})
  const [enviado, setEnviado] = useState(false)

  const set = (campo, valor) => {
    setDados((d) => ({ ...d, [campo]: valor }))
    if (tocado[campo] && VALIDAR[campo]) setErros((e) => ({ ...e, [campo]: VALIDAR[campo](valor) }))
  }
  const blur = (campo) => {
    setTocado((t) => ({ ...t, [campo]: true }))
    if (VALIDAR[campo]) setErros((e) => ({ ...e, [campo]: VALIDAR[campo](dados[campo]) }))
  }

  const onSubmit = (e) => {
    e.preventDefault()
    if (dados.site) return // honeypot anti-bot
    const novos = Object.fromEntries(Object.keys(VALIDAR).map((k) => [k, VALIDAR[k](dados[k])]))
    setErros(novos)
    setTocado({ nome: true, telefone: true, moto: true, consentimento: true })
    const primeiro = Object.keys(novos).find((k) => novos[k])
    if (primeiro) {
      formRef.current?.querySelector(`[name="${primeiro}"]`)?.focus()
      return
    }
    const msg = [
      'Olá, Rota 406! Quero simular um financiamento.',
      `Nome: ${limpar(dados.nome, 80)}`,
      `Telefone: ${mascaraTelefone(dados.telefone)}`,
      `Moto de interesse: ${limpar(dados.moto, 80)}`,
      dados.entrada && `Entrada: R$ ${somenteDigitos(dados.entrada).slice(0, 7)}`,
      `Tenho moto para troca: ${dados.troca === 'sim' ? 'Sim' : 'Não'}`,
      dados.mensagem && `Obs.: ${limpar(dados.mensagem, 400)}`,
    ]
      .filter(Boolean)
      .join('\n')
    window.open(linkWhatsApp(msg), '_blank', 'noopener,noreferrer')
    setEnviado(true)
  }

  const fieldProps = (campo) => ({
    id: `${uid}-${campo}`,
    name: campo,
    'aria-invalid': erros[campo] ? 'true' : undefined,
    'aria-describedby': erros[campo] ? `${uid}-${campo}-erro` : undefined,
  })
  const erro = (campo) => (
    <AnimatePresence>
      {erros[campo] && (
        <motion.span
          id={`${uid}-${campo}-erro`}
          className="field-error"
          role="alert"
          initial={{ opacity: 0, y: -4 }}
          animate={{ opacity: 1, y: 0 }}
          exit={{ opacity: 0 }}
        >
          <WarningCircle size={16} weight="fill" aria-hidden="true" /> {erros[campo]}
        </motion.span>
      )}
    </AnimatePresence>
  )

  return (
    <section id="financiamento" className="section form-section on-dark" aria-labelledby="fin-title">
      <div className="container form-grid">
        <Reveal>
          <span className="eyebrow text-yellow">Financiamento e troca</span>
          <h2 id="fin-title" className="section-title display">
            Sai de moto <span className="italic text-yellow">ainda hoje</span>
          </h2>
          <p className="section-lead">
            Preencha em 1 minuto. A gente monta a melhor proposta e te responde no WhatsApp.
          </p>
          <ul className="form-perks">
            <li><span className="perk-icon"><CurrencyCircleDollar size={24} weight="bold" aria-hidden="true" /></span><div><strong>Parcelas que cabem no bolso</strong><span>Simulação com vários bancos parceiros.</span></div></li>
            <li><span className="perk-icon"><ArrowsLeftRight size={24} weight="bold" aria-hidden="true" /></span><div><strong>Sua moto vale como entrada</strong><span>Avaliamos na hora, na loja.</span></div></li>
            <li><span className="perk-icon"><Clock size={24} weight="bold" aria-hidden="true" /></span><div><strong>Resposta rápida</strong><span>Atendimento direto com a equipe.</span></div></li>
          </ul>
        </Reveal>

        <Reveal delay={0.1}>
          <form ref={formRef} className="form-card" onSubmit={onSubmit} noValidate aria-labelledby={`${uid}-form-title`}>
            <h3 id={`${uid}-form-title`}>Simule agora</h3>
            <div className="fields">
              <div className="field">
                <label htmlFor={`${uid}-nome`}>Nome <span className="req" aria-hidden="true">*</span></label>
                <input {...fieldProps('nome')} type="text" autoComplete="name" maxLength={80} required
                  value={dados.nome} onChange={(e) => set('nome', e.target.value)} onBlur={() => blur('nome')} />
                {erro('nome')}
              </div>
              <div className="fields fields-2">
                <div className="field">
                  <label htmlFor={`${uid}-telefone`}>WhatsApp <span className="req" aria-hidden="true">*</span></label>
                  <input {...fieldProps('telefone')} type="tel" inputMode="numeric" autoComplete="tel-national" maxLength={16} required
                    placeholder="(48) 99999-9999"
                    value={dados.telefone} onChange={(e) => set('telefone', mascaraTelefone(e.target.value))} onBlur={() => blur('telefone')} />
                  {erro('telefone')}
                </div>
                <div className="field">
                  <label htmlFor={`${uid}-entrada`}>Entrada (opcional)</label>
                  <input id={`${uid}-entrada`} name="entrada" type="text" inputMode="numeric" maxLength={9} placeholder="R$ 0"
                    value={dados.entrada} onChange={(e) => set('entrada', somenteDigitos(e.target.value).slice(0, 7))} />
                </div>
              </div>
              <div className="field">
                <label htmlFor={`${uid}-moto`}>Moto de interesse <span className="req" aria-hidden="true">*</span></label>
                <input {...fieldProps('moto')} type="text" maxLength={80} required placeholder="Ex.: Honda XRE 300"
                  value={dados.moto} onChange={(e) => set('moto', e.target.value)} onBlur={() => blur('moto')} />
                {erro('moto')}
              </div>
              <fieldset className="field">
                <legend>Tem moto para dar na troca?</legend>
                <div className="radio-row" style={{ marginTop: 6 }}>
                  {[['sim', 'Sim, tenho'], ['nao', 'Não']].map(([v, l]) => (
                    <label key={v} className="radio-pill">
                      <input type="radio" name="troca" value={v} checked={dados.troca === v} onChange={() => set('troca', v)} />
                      <span>{l}</span>
                    </label>
                  ))}
                </div>
              </fieldset>
              <div className="field">
                <label htmlFor={`${uid}-mensagem`}>Observações (opcional)</label>
                <textarea id={`${uid}-mensagem`} name="mensagem" maxLength={400}
                  value={dados.mensagem} onChange={(e) => set('mensagem', e.target.value)} />
                <span className="field-help">{dados.mensagem.length}/400</span>
              </div>

              {/* Honeypot: invisível para pessoas, bots preenchem */}
              <div className="hp" aria-hidden="true">
                <label htmlFor={`${uid}-site`}>Site</label>
                <input id={`${uid}-site`} name="site" tabIndex={-1} autoComplete="off" value={dados.site} onChange={(e) => set('site', e.target.value)} />
              </div>

              <div className="field">
                <label className="consent">
                  <input {...fieldProps('consentimento')} type="checkbox" checked={dados.consentimento}
                    onChange={(e) => set('consentimento', e.target.checked)} onBlur={() => blur('consentimento')} />
                  <span>Autorizo a Rota 406 a entrar em contato comigo pelo WhatsApp sobre esta simulação (LGPD). Seus dados não são armazenados neste site.</span>
                </label>
                {erro('consentimento')}
              </div>

              <motion.button type="submit" className="btn btn-primary btn-lg" whileHover={{ scale: 1.02 }} whileTap={{ scale: 0.97 }}>
                <PaperPlaneTilt size={20} weight="fill" aria-hidden="true" /> Enviar pelo WhatsApp
              </motion.button>

              <AnimatePresence>
                {enviado && (
                  <motion.p className="form-status" role="status" initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0 }}>
                    <CheckCircle size={20} weight="fill" aria-hidden="true" /> Pronto! Finalize o envio na janela do WhatsApp.
                  </motion.p>
                )}
              </AnimatePresence>
              <p className="field-help" style={{ display: 'flex', gap: 6, alignItems: 'center' }}>
                <ShieldCheck size={16} weight="fill" aria-hidden="true" /> Conexão segura. Nada é enviado sem a sua confirmação.
              </p>
            </div>
          </form>
        </Reveal>
      </div>
    </section>
  )
}
