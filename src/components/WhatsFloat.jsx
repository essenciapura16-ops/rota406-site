import { motion, useMotionValueEvent, useScroll } from 'motion/react'
import { useState } from 'react'
import { WhatsappLogo } from '@phosphor-icons/react'
import { linkWhatsApp } from '../data/loja.js'

export default function WhatsFloat() {
  const { scrollY } = useScroll()
  const [show, setShow] = useState(false)
  useMotionValueEvent(scrollY, 'change', (y) => setShow(y > 500))

  return (
    <motion.a
      className="whats-float"
      href={linkWhatsApp('Olá! Vim pelo site da Rota 406 e quero falar com um vendedor.')}
      target="_blank"
      rel="noopener noreferrer"
      aria-label="Conversar no WhatsApp"
      initial={false}
      animate={{ scale: show ? 1 : 0, opacity: show ? 1 : 0 }}
      transition={{ type: 'spring', stiffness: 300, damping: 20 }}
      whileHover={{ scale: 1.1 }}
      whileTap={{ scale: 0.92 }}
      style={{ pointerEvents: show ? 'auto' : 'none' }}
      tabIndex={show ? 0 : -1}
    >
      <motion.span
        className="pulse"
        aria-hidden="true"
        animate={{ scale: [1, 1.5], opacity: [0.7, 0] }}
        transition={{ duration: 1.8, repeat: Infinity, ease: 'easeOut' }}
      />
      <WhatsappLogo size={32} weight="fill" aria-hidden="true" />
    </motion.a>
  )
}
