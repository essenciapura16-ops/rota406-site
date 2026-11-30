import { motion } from 'motion/react'
import { Star } from '@phosphor-icons/react'

const ITENS = ['Honda', 'Yamaha', 'Suzuki', 'Kawasaki', 'BMW', 'Triumph', 'Elétricas', 'Motos 0km', 'Abaixo da FIPE', 'Aceitamos troca']

export default function Marquee({ alt = false, items = ITENS, reverse = false }) {
  const row = [...items, ...items]
  return (
    <div className={`marquee ${alt ? 'alt' : ''}`} aria-label={items.join(', ')} role="region">
      <motion.div
        className="marquee-track"
        aria-hidden="true"
        animate={{ x: reverse ? ['-50%', '0%'] : ['0%', '-50%'] }}
        transition={{ duration: 32, repeat: Infinity, ease: 'linear' }}
      >
        {row.map((t, i) => (
          <span className="marquee-item" key={i}>
            {t} <Star size={22} weight="fill" />
          </span>
        ))}
      </motion.div>
    </div>
  )
}
