import { motion } from 'motion/react'

export const EASE_OUT = [0.22, 1, 0.36, 1]

/** Revela o conteúdo ao entrar na tela (uma vez). */
export default function Reveal({ children, delay = 0, y = 28, as = 'div', className, ...rest }) {
  const Tag = motion[as]
  return (
    <Tag
      className={className}
      initial={{ opacity: 0, y }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, margin: '-80px' }}
      transition={{ duration: 0.6, ease: EASE_OUT, delay }}
      {...rest}
    >
      {children}
    </Tag>
  )
}

export const staggerParent = {
  hidden: {},
  show: { transition: { staggerChildren: 0.08 } },
}
export const staggerChild = {
  hidden: { opacity: 0, y: 32 },
  show: { opacity: 1, y: 0, transition: { duration: 0.55, ease: EASE_OUT } },
}
