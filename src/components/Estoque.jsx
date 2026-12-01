import { forwardRef, useCallback, useDeferredValue, useEffect, useMemo, useRef, useState } from 'react'
import { AnimatePresence, LayoutGroup, motion } from 'motion/react'
import {
  ArrowRight, Calendar, CheckCircle, Gauge, Lightning, MagnifyingGlass, Motorcycle, Tag, WhatsappLogo, X,
} from '@phosphor-icons/react'
import { CATEGORIAS, CONDICOES, formatarPreco } from '../data/estoque.js'
import { useEstoque } from '../lib/useEstoque.js'
import { linkInstagram, linkWhatsApp } from '../data/loja.js'
import MotoArte from './MotoArte.jsx'
import Galeria from './Galeria.jsx'
import MultiColor from './MultiColor.jsx'
import Reveal, { EASE_OUT } from './Reveal.jsx'

const normalizar = (s) => s.normalize('NFD').replace(/[̀-ͯ]/g, '').toLowerCase()

function Media({ moto, ...galeria }) {
  return moto.fotos?.length ? (
    <Galeria fotos={moto.fotos} alt={`${moto.marca} ${moto.modelo}${moto.ano ? ` ${moto.ano}` : ''}`} {...galeria} />
  ) : (
    <MotoArte moto={moto} />
  )
}

const nomeCondicao = (c) => CONDICOES.find((x) => x.id === c)?.nome.replace(/s$/, '') ?? ''

const msgInteresse = (m) =>
  `Olá! Vi no site e tenho interesse na ${m.marca} ${m.modelo}${m.ano ? ` ${m.ano}` : ''}. Ainda está disponível?`

const MotoCard = forwardRef(function MotoCard({ moto, onOpen }, ref) {
  const [foto, setFoto] = useState(0)
  return (
    <motion.article
      ref={ref}
      layout
      className="card"
      initial={{ opacity: 0, scale: 0.94, y: 20 }}
      animate={{ opacity: 1, scale: 1, y: 0 }}
      exit={{ opacity: 0, scale: 0.94, transition: { duration: 0.18 } }}
      transition={{ duration: 0.4, ease: EASE_OUT }}
      whileHover={{ y: -6 }}
    >
      <motion.div className="card-media">
        {moto.destaque && (
          <span className="card-badge"><Tag size={14} weight="fill" aria-hidden="true" /> {moto.destaque}</span>
        )}
        <span className="card-brand">{moto.marca}</span>
        <Media moto={moto} onTrocar={setFoto} />
      </motion.div>
      <div className="card-body">
        {moto.condicao && <span className={`card-cond cond-${moto.condicao}`}>{nomeCondicao(moto.condicao)}</span>}
        <h3 className="card-title">{moto.modelo}</h3>
        <div className="card-meta">
          {moto.potencia && <span><Lightning size={16} weight="fill" aria-hidden="true" /> {moto.potencia}</span>}
          {(!moto.potencia || moto.ano) && <span><Calendar size={16} weight="bold" aria-hidden="true" /> {moto.ano ?? 'Ano: consulte'}</span>}
          {moto.km != null && <span><Gauge size={16} weight="bold" aria-hidden="true" /> {moto.km.toLocaleString('pt-BR')} km</span>}
        </div>
        <div className="card-price">
          <span className="price tabular">{formatarPreco(moto.preco)}</span>
          {typeof moto.fipe === 'number' && (
            <span className="price-fipe">FIPE <s>{formatarPreco(moto.fipe)}</s></span>
          )}
        </div>
        <div className="card-actions">
          <button className="btn btn-primary" onClick={() => onOpen(moto, foto)} aria-haspopup="dialog">
            Ver detalhes <ArrowRight size={16} weight="bold" aria-hidden="true" />
          </button>
          <a
            className="icon-btn"
            href={linkWhatsApp(msgInteresse(moto))}
            target="_blank"
            rel="noopener noreferrer"
            aria-label={`Perguntar sobre ${moto.marca} ${moto.modelo} no WhatsApp`}
          >
            <WhatsappLogo size={22} weight="fill" color="#1fae54" aria-hidden="true" />
          </a>
        </div>
      </div>
    </motion.article>
  )
})

function MotoModal({ moto, foto = 0, onClose }) {
  const dialogRef = useRef(null)
  const closeRef = useRef(null)

  useEffect(() => {
    const opener = document.activeElement
    const prevOverflow = document.body.style.overflow
    document.body.style.overflow = 'hidden'
    closeRef.current?.focus()

    const onKey = (e) => {
      if (e.key === 'Escape') onClose()
      if (e.key === 'Tab' && dialogRef.current) {
        const f = dialogRef.current.querySelectorAll('a[href], button:not([disabled])')
        const first = f[0]
        const last = f[f.length - 1]
        if (e.shiftKey && document.activeElement === first) { e.preventDefault(); last.focus() }
        else if (!e.shiftKey && document.activeElement === last) { e.preventDefault(); first.focus() }
      }
    }
    window.addEventListener('keydown', onKey)
    return () => {
      document.body.style.overflow = prevOverflow
      window.removeEventListener('keydown', onKey)
      opener?.focus?.()
    }
  }, [onClose])

  return (
    <motion.div
      className="modal-backdrop"
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0, transition: { duration: 0.2 } }}
      onClick={(e) => e.target === e.currentTarget && onClose()}
    >
      <motion.div
        ref={dialogRef}
        className="modal"
        role="dialog"
        aria-modal="true"
        aria-labelledby="modal-title"
        initial={{ y: 60, opacity: 0 }}
        animate={{ y: 0, opacity: 1 }}
        exit={{ y: 40, opacity: 0, transition: { duration: 0.2 } }}
        transition={{ type: 'spring', stiffness: 260, damping: 28 }}
      >
        <button ref={closeRef} className="modal-close" onClick={onClose} aria-label="Fechar detalhes">
          <X size={22} weight="bold" aria-hidden="true" />
        </button>
        <motion.div className="modal-media">
          {moto.destaque && (
            <span className="card-badge"><Tag size={14} weight="fill" aria-hidden="true" /> {moto.destaque}</span>
          )}
          <Media moto={moto} inicio={foto} grande />
        </motion.div>
        <div className="modal-body">
          <span className="eyebrow">{moto.marca}</span>
          <h2 id="modal-title" className="display" style={{ fontSize: 'clamp(36px, 5vw, 52px)' }}>{moto.modelo}</h2>
          <div className="card-price">
            <span className="price tabular" style={{ fontSize: 44 }}>{formatarPreco(moto.preco)}</span>
            {typeof moto.fipe === 'number' && (
              <span className="price-fipe">
                FIPE <s>{formatarPreco(moto.fipe)}</s> · economia de <b>{formatarPreco(moto.fipe - moto.preco)}</b>
              </span>
            )}
          </div>
          <dl className="spec-list">
            {moto.potencia && <div className="spec"><dt>Potência</dt><dd>{moto.potencia}</dd></div>}
            {(!moto.potencia || moto.ano) && <div className="spec"><dt>Ano</dt><dd>{moto.ano ?? 'Consulte'}</dd></div>}
            {moto.km != null && <div className="spec"><dt>Quilometragem</dt><dd>{moto.km.toLocaleString('pt-BR')} km</dd></div>}
            {moto.condicao && <div className="spec"><dt>Condição</dt><dd>{nomeCondicao(moto.condicao)}</dd></div>}
            <div className="spec"><dt>Categoria</dt><dd>{CATEGORIAS.find((c) => c.id === moto.categoria)?.nome}</dd></div>
            {!moto.potencia && <div className="spec"><dt>Marca</dt><dd>{moto.marca}</dd></div>}
          </dl>
          {moto.condicao === 'repasse' ? (
            <p className="repasse-aviso">
              <b>Moto de repasse:</b> preço especial, vendida no estado em que se encontra. Chame no WhatsApp para saber todos os detalhes.
            </p>
          ) : (
            <ul className="check-list">
              {['Documentação verificada', 'Aceitamos sua moto na troca', 'Financiamento facilitado'].map((t) => (
                <li key={t}><CheckCircle size={20} weight="fill" color="#00873f" aria-hidden="true" /> {t}</li>
              ))}
            </ul>
          )}
          <a
            className="btn btn-whats btn-lg"
            href={linkWhatsApp(msgInteresse(moto))}
            target="_blank"
            rel="noopener noreferrer"
          >
            <WhatsappLogo size={22} weight="fill" aria-hidden="true" /> Quero esta moto
          </a>
          <a className="btn btn-ghost" href="#financiamento" onClick={onClose}>Simular financiamento</a>
        </div>
      </motion.div>
    </motion.div>
  )
}

export default function Estoque() {
  const [categoria, setCategoria] = useState('todas')
  const [condicao, setCondicao] = useState('todas')
  const [busca, setBusca] = useState('')
  const [ordem, setOrdem] = useState('destaque')
  const [aberta, setAberta] = useState(null)
  const buscaAdiada = useDeferredValue(busca)
  const fechar = useCallback(() => setAberta(null), [])
  const abrir = useCallback((moto, foto = 0) => setAberta({ moto, foto }), [])
  const { motos: ESTOQUE, carregando, erro } = useEstoque()

  // Abas de condição: "0km" só aparece quando houver moto 0km cadastrada
  const abas = useMemo(
    () =>
      CONDICOES.map((c) => ({ ...c, qtd: c.id === 'todas' ? ESTOQUE.length : ESTOQUE.filter((m) => m.condicao === c.id).length }))
        .filter((c) => c.id === 'todas' || c.qtd > 0),
    [ESTOQUE],
  )

  const lista = useMemo(() => {
    const q = normalizar(buscaAdiada.trim().slice(0, 60))
    let r = ESTOQUE.filter(
      (m) =>
        (condicao === 'todas' || m.condicao === condicao) &&
        (categoria === 'todas' || m.categoria === categoria) &&
        (!q || normalizar(`${m.marca} ${m.modelo} ${m.ano ?? ''}`).includes(q)),
    )
    const preco = (m) => (typeof m.preco === 'number' ? m.preco : Infinity)
    if (ordem === 'menor') r = [...r].sort((a, b) => preco(a) - preco(b))
    if (ordem === 'maior') r = [...r].sort((a, b) => (b.preco ?? -1) - (a.preco ?? -1))
    // Destaques: motos com fotos primeiro (na ordem do painel), depois as com selo de destaque
    const peso = (m) => (m.fotos?.length ? 2 : 0) + (m.destaque ? 1 : 0)
    if (ordem === 'destaque') r = [...r].sort((a, b) => peso(b) - peso(a))
    return r
  }, [ESTOQUE, condicao, categoria, buscaAdiada, ordem])

  return (
    <section id="estoque" className="section estoque" aria-labelledby="estoque-title">
      <div className="container">
        <div className="estoque-head">
          <Reveal>
            <span className="eyebrow">Estoque</span>
            <h2 id="estoque-title" className="section-title display">
              Escolha sua <MultiColor>próxima rota</MultiColor>
            </h2>
            <p className="section-lead">Motos 0km e seminovas revisadas, multimarcas e com preço justo. Achou a sua? Chama no WhatsApp.</p>
          </Reveal>
        </div>

        <LayoutGroup id="abas">
          <div className="abas" role="tablist" aria-label="Condição da moto">
            {abas.map((c) => (
              <button
                key={c.id}
                role="tab"
                className="aba"
                aria-selected={condicao === c.id}
                onClick={() => setCondicao(c.id)}
              >
                {condicao === c.id && (
                  <motion.span layoutId="aba-bg" className="aba-bg" transition={{ type: 'spring', stiffness: 400, damping: 34 }} />
                )}
                {c.nome} <span className="aba-qtd">{c.qtd}</span>
              </button>
            ))}
          </div>
        </LayoutGroup>

        <div className="toolbar">
          <LayoutGroup id="chips">
            <div className="chips" role="group" aria-label="Filtrar por categoria">
              {CATEGORIAS.map((c) => (
                <button
                  key={c.id}
                  className="chip"
                  aria-pressed={categoria === c.id}
                  onClick={() => setCategoria(c.id)}
                >
                  {categoria === c.id && (
                    <motion.span layoutId="chip-bg" className="chip-bg" transition={{ type: 'spring', stiffness: 400, damping: 32 }} />
                  )}
                  {c.nome}
                </button>
              ))}
            </div>
          </LayoutGroup>
          <div className="toolbar-right">
            <div className="search">
              <label htmlFor="busca" className="sr-only">Buscar moto</label>
              <MagnifyingGlass size={20} weight="bold" aria-hidden="true" />
              <input
                id="busca"
                type="search"
                placeholder="Buscar marca ou modelo"
                value={busca}
                maxLength={60}
                autoComplete="off"
                onChange={(e) => setBusca(e.target.value)}
              />
            </div>
            <div className="sort">
              <label htmlFor="ordem" className="sr-only">Ordenar</label>
              <select id="ordem" value={ordem} onChange={(e) => setOrdem(e.target.value)}>
                <option value="destaque">Destaques</option>
                <option value="menor">Menor preço</option>
                <option value="maior">Maior preço</option>
              </select>
            </div>
          </div>
        </div>

        <p className="result-count" aria-live="polite">
          {carregando ? 'Carregando estoque…' : `${lista.length} ${lista.length === 1 ? 'moto encontrada' : 'motos encontradas'}`}
        </p>

        <motion.div layout className="grid-motos">
          <AnimatePresence mode="popLayout">
            {carregando && Array.from({ length: 6 }, (_, i) => (
              <div key={`esqueleto-${i}`} className="card card-esqueleto" aria-hidden="true">
                <div className="card-media" />
                <div className="card-body"><span /><span /><span /></div>
              </div>
            ))}
            {lista.map((m) => (
              <MotoCard key={m.id} moto={m} onOpen={abrir} />
            ))}
            {!carregando && lista.length === 0 && (
              <motion.div key="vazio" className="empty" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}>
                <Motorcycle size={48} weight="duotone" aria-hidden="true" />
                <h3>{erro ? 'Não foi possível carregar o estoque' : 'Nenhuma moto encontrada'}</h3>
                <p>{erro ? 'Tente recarregar a página ou fale com a gente no WhatsApp.' : 'Não achou o modelo? A gente busca para você.'}</p>
                <a
                  className="btn btn-primary"
                  style={{ marginTop: 16 }}
                  href={linkWhatsApp(`Olá! Estou procurando ${busca ? `uma ${busca}` : 'uma moto'}. Vocês conseguem?`)}
                  target="_blank"
                  rel="noopener noreferrer"
                >
                  <WhatsappLogo size={20} weight="fill" aria-hidden="true" /> Encomendar moto
                </a>
              </motion.div>
            )}
          </AnimatePresence>
        </motion.div>

        <p className="estoque-note">
          O estoque muda rápido. Veja as novidades no{' '}
          <a href={linkInstagram} target="_blank" rel="noopener noreferrer"><b>Instagram @rota406motos</b></a>.
        </p>
      </div>

      <AnimatePresence>
        {aberta && <MotoModal key={aberta.moto.id} moto={aberta.moto} foto={aberta.foto} onClose={fechar} />}
      </AnimatePresence>
    </section>
  )
}
