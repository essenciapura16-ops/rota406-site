import { motion, useScroll, useSpring } from 'motion/react'
import Header from './components/Header.jsx'
import Hero from './components/Hero.jsx'
import Marquee from './components/Marquee.jsx'
import Estoque from './components/Estoque.jsx'
import Vantagens from './components/Vantagens.jsx'
import Historia from './components/Historia.jsx'
import ProvaSocial from './components/ProvaSocial.jsx'
import Clientes from './components/Clientes.jsx'
import ComoComprar from './components/ComoComprar.jsx'
import Financiamento from './components/Financiamento.jsx'
import Instagram from './components/Instagram.jsx'
import Localizacao from './components/Localizacao.jsx'
import Footer from './components/Footer.jsx'
import WhatsFloat from './components/WhatsFloat.jsx'

export default function App() {
  const { scrollYProgress } = useScroll()
  const scaleX = useSpring(scrollYProgress, { stiffness: 120, damping: 30, restDelta: 0.001 })

  return (
    <>
      <a className="skip-link" href="#conteudo">Pular para o conteúdo</a>
      <motion.div className="progress" style={{ scaleX }} aria-hidden="true" />
      <Header />
      <main id="conteudo" tabIndex={-1}>
        <Hero />
        <Marquee />
        <Estoque />
        <Vantagens />
        <Historia />
        <ProvaSocial />
        <Clientes />
        <ComoComprar />
        <Financiamento />
        <Instagram />
        <Localizacao />
      </main>
      <Footer />
      <WhatsFloat />
    </>
  )
}
