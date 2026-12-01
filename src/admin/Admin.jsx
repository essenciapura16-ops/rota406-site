import { useCallback, useEffect, useMemo, useRef, useState } from 'react'
import {
  ArrowLeft, ArrowRight, ArrowCounterClockwise, CheckCircle, ImageSquare, MagnifyingGlass, PencilSimple, Plus,
  SignOut, Star, Trash, WarningCircle, X,
} from '@phosphor-icons/react'
import { supabase } from './supabase.js'
import { apagarFotos, enviarFoto, reduzirFoto } from './fotos.js'
import { CATEGORIAS, CONDICOES, formatarPreco } from '../data/estoque.js'
import { urlFoto } from '../lib/supabaseConfig.js'

const MARCAS = ['Honda', 'Yamaha', 'Suzuki', 'Kawasaki', 'BMW', 'Triumph', 'Shineray', 'Haojue', 'Dafra', 'Scooter elétrica']
const CONDS = CONDICOES.filter((c) => c.id !== 'todas')
const CATS = CATEGORIAS.filter((c) => c.id !== 'todas')
const nomeCond = (id) => CONDS.find((c) => c.id === id)?.nome.replace(/s$/, '') ?? id

const slug = (t) =>
  t.normalize('NFD').replace(/[̀-ͯ]/g, '').toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '').slice(0, 40)

const numero = (v) => {
  const n = parseInt(String(v).replace(/\D/g, ''), 10)
  return Number.isFinite(n) ? n : null
}

/* ============================== LOGIN ============================== */

function Login() {
  const [email, setEmail] = useState('')
  const [senha, setSenha] = useState('')
  const [erro, setErro] = useState('')
  const [enviando, setEnviando] = useState(false)

  const entrar = async (e) => {
    e.preventDefault()
    setErro('')
    setEnviando(true)
    const { error } = await supabase.auth.signInWithPassword({ email: email.trim(), password: senha })
    setEnviando(false)
    if (error) setErro(error.message.includes('Invalid') ? 'E-mail ou senha incorretos.' : 'Não foi possível entrar. Tente de novo.')
  }

  return (
    <main className="adm-login">
      <form className="adm-login-card" onSubmit={entrar}>
        <img src="/logo-rota406.png" alt="Rota 406 Multimotos" width="648" height="385" />
        <h1>Painel do estoque</h1>
        <label>
          E-mail
          <input type="email" autoComplete="username" required value={email} onChange={(e) => setEmail(e.target.value)} />
        </label>
        <label>
          Senha
          <input type="password" autoComplete="current-password" required value={senha} onChange={(e) => setSenha(e.target.value)} />
        </label>
        {erro && <p className="adm-erro" role="alert"><WarningCircle size={18} weight="fill" /> {erro}</p>}
        <button className="btn btn-primary btn-lg" disabled={enviando}>{enviando ? 'Entrando…' : 'Entrar'}</button>
      </form>
    </main>
  )
}

/* ============================== EDITOR ============================== */

const VAZIA = {
  id: null, marca: 'Honda', modelo: '', ano: '', km: '', potencia: '', categoria: 'street', condicao: 'seminova',
  preco: '', fipe: '', destaque: '', fotos: [],
}

function Editor({ moto, ordemNova, onFechar, onSalvo }) {
  const [f, setF] = useState(() =>
    moto
      ? {
          ...VAZIA, ...moto,
          ano: moto.ano ?? '', km: moto.km ?? '', preco: moto.preco ?? '', fipe: moto.fipe ?? '',
          potencia: moto.potencia ?? '', destaque: moto.destaque ?? '',
          fotos: moto.fotos.map((c) => ({ caminho: c, url: urlFoto(c) })),
        }
      : VAZIA,
  )
  const [status, setStatus] = useState('')
  const [erro, setErro] = useState('')
  const [salvando, setSalvando] = useState(false)
  const inputFotos = useRef(null)
  const original = useRef(moto?.fotos ?? [])

  const campo = (k) => (e) => setF((x) => ({ ...x, [k]: e.target.value }))

  // libera as pré-visualizações locais ao fechar
  useEffect(() => () => f.fotos.forEach((p) => p.blob && URL.revokeObjectURL(p.url)), []) // eslint-disable-line react-hooks/exhaustive-deps

  const adicionarFotos = async (lista) => {
    const arquivos = [...lista].filter((a) => a.type.startsWith('image/') || /\.(heic|heif)$/i.test(a.name))
    if (!arquivos.length) return
    setErro('')
    for (const [i, a] of arquivos.entries()) {
      setStatus(`Preparando foto ${i + 1} de ${arquivos.length}…`)
      try {
        const blob = await reduzirFoto(a)
        setF((x) => ({ ...x, fotos: [...x.fotos, { blob, url: URL.createObjectURL(blob) }] }))
      } catch {
        setErro(`Não consegui abrir a foto "${a.name}". Tente outra.`)
      }
    }
    setStatus('')
  }

  const mover = (i, d) =>
    setF((x) => {
      const fotos = [...x.fotos]
      const j = i + d
      if (j < 0 || j >= fotos.length) return x
      ;[fotos[i], fotos[j]] = [fotos[j], fotos[i]]
      return { ...x, fotos }
    })
  const virarCapa = (i) =>
    setF((x) => {
      const fotos = [...x.fotos]
      const [p] = fotos.splice(i, 1)
      return { ...x, fotos: [p, ...fotos] }
    })
  const remover = (i) =>
    setF((x) => {
      const p = x.fotos[i]
      if (p.blob) URL.revokeObjectURL(p.url)
      return { ...x, fotos: x.fotos.filter((_, k) => k !== i) }
    })

  const salvar = async (e) => {
    e.preventDefault()
    setErro('')
    if (!f.modelo.trim()) return setErro('Preencha o modelo.')
    if (!f.fotos.length) return setErro('Adicione pelo menos uma foto.')
    setSalvando(true)
    try {
      const id = f.id ?? `${slug(`${f.modelo}-${f.ano}`)}-${Date.now().toString(36).slice(-4)}`
      const novas = f.fotos.filter((p) => p.blob)
      const caminhos = []
      let n = 0
      for (const p of f.fotos) {
        if (p.blob) {
          n += 1
          setStatus(`Enviando foto ${n} de ${novas.length}…`)
          caminhos.push(await enviarFoto(id, p.blob, n))
        } else caminhos.push(p.caminho)
      }
      setStatus('Salvando…')
      const linha = {
        id,
        marca: f.marca.trim() || 'Honda',
        modelo: f.modelo.trim(),
        ano: numero(f.ano),
        km: numero(f.km),
        potencia: f.condicao === 'eletrica' ? f.potencia.trim() || null : null,
        categoria: f.categoria,
        condicao: f.condicao,
        preco: numero(f.preco),
        fipe: numero(f.fipe),
        destaque: f.destaque.trim() || null,
        fotos: caminhos,
        ...(moto ? {} : { ordem: ordemNova, vendida: false }),
      }
      const { error } = await supabase.from('motos').upsert(linha)
      if (error) throw error
      const removidas = original.current.filter((c) => !caminhos.includes(c))
      await apagarFotos(removidas).catch(() => {})
      onSalvo()
    } catch (e2) {
      console.error(e2)
      setErro(
        e2?.message?.includes('row-level security') || e2?.statusCode === '403'
          ? 'Este login não tem permissão para alterar o estoque.'
          : 'Não foi possível salvar. Verifique a internet e tente de novo.',
      )
    } finally {
      setSalvando(false)
      setStatus('')
    }
  }

  return (
    <div className="adm-editor" role="dialog" aria-modal="true" aria-labelledby="editor-titulo">
      <form className="adm-editor-folha" onSubmit={salvar}>
        <header className="adm-editor-topo">
          <button type="button" className="adm-icone" onClick={onFechar} aria-label="Fechar sem salvar" disabled={salvando}>
            <X size={22} weight="bold" />
          </button>
          <h2 id="editor-titulo">{moto ? 'Editar moto' : 'Nova moto'}</h2>
          <span />
        </header>

        <div className="adm-editor-corpo">
          <section className="adm-bloco">
            <h3>Fotos <small>a primeira é a capa do site</small></h3>
            <div className="adm-fotos">
              {f.fotos.map((p, i) => (
                <figure key={p.url} className={i === 0 ? 'is-capa' : ''}>
                  <img src={p.url} alt={`Foto ${i + 1}`} loading="lazy" />
                  {i === 0 && <span className="adm-capa-tag">Capa</span>}
                  <div className="adm-foto-acoes">
                    <button type="button" onClick={() => mover(i, -1)} disabled={i === 0} aria-label="Mover para a esquerda"><ArrowLeft size={16} weight="bold" /></button>
                    {i !== 0 && <button type="button" onClick={() => virarCapa(i)} aria-label="Usar como capa"><Star size={16} weight="fill" /></button>}
                    <button type="button" onClick={() => mover(i, 1)} disabled={i === f.fotos.length - 1} aria-label="Mover para a direita"><ArrowRight size={16} weight="bold" /></button>
                    <button type="button" className="perigo" onClick={() => remover(i)} aria-label="Remover foto"><Trash size={16} weight="bold" /></button>
                  </div>
                </figure>
              ))}
              <button type="button" className="adm-add-foto" onClick={() => inputFotos.current?.click()} disabled={salvando}>
                <ImageSquare size={32} weight="duotone" />
                Adicionar fotos
              </button>
            </div>
            <input
              ref={inputFotos}
              type="file"
              accept="image/*"
              multiple
              hidden
              onChange={(e) => { adicionarFotos(e.target.files); e.target.value = '' }}
            />
          </section>

          <section className="adm-bloco">
            <h3>Onde aparece</h3>
            <div className="adm-segmento" role="radiogroup" aria-label="Aba do site">
              {CONDS.map((c) => (
                <button
                  key={c.id}
                  type="button"
                  role="radio"
                  aria-checked={f.condicao === c.id}
                  className={`cond-${c.id}`}
                  onClick={() => setF((x) => ({ ...x, condicao: c.id, km: c.id === '0km' ? '0' : x.km }))}
                >
                  {c.nome}
                </button>
              ))}
            </div>
          </section>

          <section className="adm-bloco adm-grade">
            <label className="col-2">
              Modelo *
              <input required placeholder="Ex.: CG 160 Titan" value={f.modelo} onChange={campo('modelo')} />
            </label>
            <label>
              Marca
              <input list="marcas" value={f.marca} onChange={campo('marca')} />
              <datalist id="marcas">{MARCAS.map((m) => <option key={m} value={m} />)}</datalist>
            </label>
            <label>
              Tipo
              <select value={f.categoria} onChange={campo('categoria')}>
                {CATS.map((c) => <option key={c.id} value={c.id}>{c.nome}</option>)}
              </select>
            </label>
            <label>
              Ano
              <input inputMode="numeric" placeholder="2022" maxLength={4} value={f.ano} onChange={campo('ano')} />
            </label>
            <label>
              KM <small>(deixe vazio se não quiser mostrar)</small>
              <input inputMode="numeric" placeholder="45000" value={f.km} onChange={campo('km')} />
            </label>
            <label>
              Preço (R$)
              <input inputMode="numeric" placeholder="15990" value={f.preco} onChange={campo('preco')} />
            </label>
            <label>
              FIPE (R$) <small>opcional</small>
              <input inputMode="numeric" placeholder="17500" value={f.fipe} onChange={campo('fipe')} />
            </label>
            {f.condicao === 'eletrica' && (
              <label>
                Potência
                <input placeholder="1000W" value={f.potencia} onChange={campo('potencia')} />
              </label>
            )}
            <label className="col-2">
              Selo na foto <small>opcional, ex.: Novidade, Abaixo da FIPE</small>
              <input maxLength={28} value={f.destaque} onChange={campo('destaque')} />
            </label>
          </section>
        </div>

        <footer className="adm-editor-rodape">
          {(status || erro) && (
            <p className={erro ? 'adm-erro' : 'adm-status'} role={erro ? 'alert' : 'status'}>
              {erro && <WarningCircle size={18} weight="fill" />} {erro || status}
            </p>
          )}
          <button className="btn btn-primary btn-lg" disabled={salvando || !!status}>
            {salvando ? 'Salvando…' : moto ? 'Salvar alterações' : 'Publicar moto'}
          </button>
        </footer>
      </form>
    </div>
  )
}

/* ============================== PAINEL ============================== */

function Painel({ email }) {
  const [motos, setMotos] = useState([])
  const [carregando, setCarregando] = useState(true)
  const [aba, setAba] = useState('venda')
  const [busca, setBusca] = useState('')
  const [editando, setEditando] = useState(null) // null | 'nova' | moto
  const [aviso, setAviso] = useState('')
  const [semPermissao, setSemPermissao] = useState(false)

  const carregar = useCallback(async () => {
    const { data, error } = await supabase
      .from('motos')
      .select('*')
      .order('ordem', { ascending: true })
      .order('criado_em', { ascending: false })
    if (!error) setMotos(data)
    setCarregando(false)
  }, [])

  useEffect(() => {
    carregar()
    supabase.rpc('is_admin').then(({ data }) => setSemPermissao(data === false))
  }, [carregar])

  const avisar = (t) => {
    setAviso(t)
    setTimeout(() => setAviso(''), 3500)
  }

  const marcarVendida = async (m, vendida) => {
    const { error } = await supabase.from('motos').update({ vendida }).eq('id', m.id)
    if (error) return avisar('Não foi possível atualizar.')
    setMotos((l) => l.map((x) => (x.id === m.id ? { ...x, vendida } : x)))
    avisar(vendida ? `${m.modelo} saiu do site.` : `${m.modelo} voltou para o site.`)
  }

  const apagar = async (m) => {
    if (!window.confirm(`Apagar de vez a ${m.marca} ${m.modelo}${m.ano ? ` ${m.ano}` : ''} e todas as fotos? Isso não pode ser desfeito.`)) return
    const { error } = await supabase.from('motos').delete().eq('id', m.id)
    if (error) return avisar('Não foi possível apagar.')
    await apagarFotos(m.fotos).catch(() => {})
    setMotos((l) => l.filter((x) => x.id !== m.id))
    avisar('Moto apagada.')
  }

  const aVenda = motos.filter((m) => !m.vendida)
  const vendidas = motos.filter((m) => m.vendida)
  const lista = useMemo(() => {
    const base = aba === 'venda' ? aVenda : vendidas
    const q = slug(busca)
    return q ? base.filter((m) => slug(`${m.marca} ${m.modelo} ${m.ano ?? ''}`).includes(q)) : base
  }, [aba, busca, motos]) // eslint-disable-line react-hooks/exhaustive-deps

  const ordemNova = motos.length ? Math.min(...motos.map((m) => m.ordem)) - 1 : 0

  return (
    <div className="adm">
      <header className="adm-topo">
        <img src="/logo-rota406.png" alt="Rota 406" width="648" height="385" />
        <div>
          <strong>Painel do estoque</strong>
          <span>{email}</span>
        </div>
        <button className="adm-icone" onClick={() => supabase.auth.signOut()} aria-label="Sair">
          <SignOut size={22} weight="bold" />
        </button>
      </header>

      <main className="adm-conteudo">
        {semPermissao && (
          <p className="adm-erro"><WarningCircle size={18} weight="fill" /> Este login não está na lista de administradores. Você pode ver, mas não alterar.</p>
        )}

        <button className="btn btn-primary btn-lg adm-nova" onClick={() => setEditando('nova')}>
          <Plus size={22} weight="bold" /> Nova moto
        </button>

        <div className="adm-abas" role="tablist">
          <button role="tab" aria-selected={aba === 'venda'} onClick={() => setAba('venda')}>
            À venda <span>{aVenda.length}</span>
          </button>
          <button role="tab" aria-selected={aba === 'vendidas'} onClick={() => setAba('vendidas')}>
            Vendidas <span>{vendidas.length}</span>
          </button>
        </div>

        <label className="adm-busca">
          <MagnifyingGlass size={20} weight="bold" aria-hidden="true" />
          <input type="search" placeholder="Buscar modelo ou ano" value={busca} onChange={(e) => setBusca(e.target.value)} aria-label="Buscar moto" />
        </label>

        {carregando ? (
          <p className="adm-status">Carregando…</p>
        ) : lista.length === 0 ? (
          <p className="adm-vazio">{aba === 'venda' ? 'Nenhuma moto à venda.' : 'Nenhuma moto marcada como vendida.'}</p>
        ) : (
          <ul className="adm-lista">
            {lista.map((m) => (
              <li key={m.id} className={m.vendida ? 'is-vendida' : ''}>
                <img src={urlFoto(m.fotos[0] ?? '')} alt="" loading="lazy" />
                <div className="adm-info">
                  <span className={`card-cond cond-${m.condicao}`}>{nomeCond(m.condicao)}</span>
                  <strong>{m.modelo}</strong>
                  <span>{[m.marca, m.ano, m.km != null ? `${m.km.toLocaleString('pt-BR')} km` : null].filter(Boolean).join(' · ')}</span>
                  <b>{formatarPreco(m.preco)}</b>
                </div>
                <div className="adm-acoes">
                  <button className="adm-btn" onClick={() => setEditando(m)}><PencilSimple size={18} weight="bold" /> Editar</button>
                  {m.vendida ? (
                    <>
                      <button className="adm-btn" onClick={() => marcarVendida(m, false)}><ArrowCounterClockwise size={18} weight="bold" /> Voltar ao site</button>
                      <button className="adm-btn perigo" onClick={() => apagar(m)}><Trash size={18} weight="bold" /> Apagar</button>
                    </>
                  ) : (
                    <button className="adm-btn vendida" onClick={() => marcarVendida(m, true)}><CheckCircle size={18} weight="fill" /> Vendida</button>
                  )}
                </div>
              </li>
            ))}
          </ul>
        )}

        <p className="adm-rodape">
          As mudanças aparecem no site na hora. <a href="/" target="_blank" rel="noopener noreferrer">Ver site</a>
        </p>
      </main>

      {editando && (
        <Editor
          moto={editando === 'nova' ? null : editando}
          ordemNova={ordemNova}
          onFechar={() => setEditando(null)}
          onSalvo={() => {
            avisar(editando === 'nova' ? 'Moto publicada no site!' : 'Alterações salvas.')
            setEditando(null)
            carregar()
          }}
        />
      )}

      {aviso && <div className="adm-toast" role="status">{aviso}</div>}
    </div>
  )
}

/* ============================== RAIZ ============================== */

export default function Admin() {
  const [sessao, setSessao] = useState(undefined)

  useEffect(() => {
    supabase.auth.getSession().then(({ data }) => setSessao(data.session))
    const { data } = supabase.auth.onAuthStateChange((_e, s) => setSessao(s))
    return () => data.subscription.unsubscribe()
  }, [])

  if (sessao === undefined) return <p className="adm-status adm-centro">Carregando…</p>
  return sessao ? <Painel email={sessao.user.email} /> : <Login />
}
