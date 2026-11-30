import { useEffect, useRef, useState } from 'react'
import { AnimatePresence, motion, useMotionValueEvent, useScroll } from 'motion/react'
import { List, X, WhatsappLogo } from '@phosphor-icons/react'
import { linkWhatsApp } from '../data/loja.js'

const LINKS = [
  { href: '#estoque', label: 'Estoque' },
  { href: '#historia', label: 'Nossa história' },
  { href: '#avaliacoes', label: 'Avaliações' },
  { href: '#clientes', label: 'Clientes' },
  { href: '#financiamento', label: 'Financiamento' },
  { href: '#contato', label: 'Contato' },
]

export default function Header() {
  const { scrollY } = useScroll()
  const [scrolled, setScrolled] = useState(false)
  const [hidden, setHidden] = useState(false)
  const [open, setOpen] = useState(false)
  const [active, setActive] = useState('')
  const closeRef = useRef(null)
  const menuBtnRef = useRef(null)

  useMotionValueEvent(scrollY, 'change', (y) => {
    const prev = scrollY.getPrevious() ?? 0
    setScrolled(y > 40)
    setHidden(y > 600 && y > prev && !open)
  })

  // Marca a seção ativa no menu
  useEffect(() => {
    const ids = LINKS.map((l) => l.href.slice(1))
    const obs = new IntersectionObserver(
      (entries) => entries.forEach((e) => e.isIntersecting && setActive(e.target.id)),
      { rootMargin: '-45% 0px -50% 0px' },
    )
    ids.forEach((id) => {
      const el = document.getElementById(id)
      if (el) obs.observe(el)
    })
    return () => obs.disconnect()
  }, [])

  // Menu mobile: trava a rolagem, foca o botão de fechar, fecha com Esc
  useEffect(() => {
    if (!open) return
    const prevOverflow = document.body.style.overflow
    document.body.style.overflow = 'hidden'
    closeRef.current?.focus()
    const onKey = (e) => e.key === 'Escape' && setOpen(false)
    window.addEventListener('keydown', onKey)
    return () => {
      document.body.style.overflow = prevOverflow
      window.removeEventListener('keydown', onKey)
      menuBtnRef.current?.focus()
    }
  }, [open])

  return (
    <>
      <motion.header
        className={`header ${scrolled ? 'is-scrolled' : ''}`}
        animate={{ y: hidden ? '-100%' : '0%' }}
        transition={{ duration: 0.3, ease: 'easeOut' }}
      >
        <div className="container header-inner">
          <a href="#topo" className="logo-link" aria-label="Rota 406 Multimotos - início">
            <img src="/logo-rota406.png" alt="" className="logo-full" width="648" height="385" />
          </a>

          <nav className="nav" aria-label="Principal">
            {LINKS.map((l) => (
              <a key={l.href} href={l.href} aria-current={active === l.href.slice(1) ? 'true' : undefined}>
                {l.label}
              </a>
            ))}
          </nav>

          <a
            className="btn btn-yellow header-cta"
            href={linkWhatsApp('Olá! Vim pelo site da Rota 406 e quero saber mais sobre as motos.')}
            target="_blank"
            rel="noopener noreferrer"
          >
            <WhatsappLogo size={20} weight="fill" aria-hidden="true" /> Fale conosco
          </a>

          <button
            ref={menuBtnRef}
            className="menu-btn"
            onClick={() => setOpen(true)}
            aria-label="Abrir menu"
            aria-expanded={open}
            aria-controls="menu-mobile"
          >
            <List size={24} weight="bold" aria-hidden="true" />
          </button>
        </div>
      </motion.header>

      <AnimatePresence>
        {open && (
          <motion.div
            id="menu-mobile"
            className="mobile-menu"
            role="dialog"
            aria-modal="true"
            aria-label="Menu"
            initial={{ clipPath: 'circle(0% at calc(100% - 40px) 36px)' }}
            animate={{ clipPath: 'circle(150% at calc(100% - 40px) 36px)' }}
            exit={{ clipPath: 'circle(0% at calc(100% - 40px) 36px)' }}
            transition={{ duration: 0.45, ease: [0.22, 1, 0.36, 1] }}
          >
            <div className="mobile-menu-top">
              <img src="/logo-rota406.png" alt="Rota 406 Multimotos" className="logo-full" width="648" height="385" />
              <button ref={closeRef} className="menu-btn" onClick={() => setOpen(false)} aria-label="Fechar menu">
                <X size={24} weight="bold" aria-hidden="true" />
              </button>
            </div>
            <nav aria-label="Menu mobile">
              {LINKS.map((l, i) => (
                <motion.a
                  key={l.href}
                  href={l.href}
                  onClick={() => setOpen(false)}
                  initial={{ opacity: 0, x: 40 }}
                  animate={{ opacity: 1, x: 0 }}
                  transition={{ delay: 0.12 + i * 0.05, duration: 0.35 }}
                >
                  {l.label}
                </motion.a>
              ))}
            </nav>
            <a
              className="btn btn-whats btn-lg"
              href={linkWhatsApp('Olá! Vim pelo site da Rota 406.')}
              target="_blank"
              rel="noopener noreferrer"
            >
              <WhatsappLogo size={22} weight="fill" aria-hidden="true" /> Chamar no WhatsApp
            </a>
          </motion.div>
        )}
      </AnimatePresence>
    </>
  )
}
