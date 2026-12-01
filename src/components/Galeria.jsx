import { useEffect, useState } from 'react'
import { AnimatePresence, motion } from 'motion/react'
import { CaretLeft, CaretRight } from '@phosphor-icons/react'

const variantes = {
  entra: (dir) => ({ x: dir > 0 ? '100%' : '-100%', opacity: 0.6 }),
  centro: { x: '0%', opacity: 1 },
  sai: (dir) => ({ x: dir > 0 ? '-100%' : '100%', opacity: 0.6 }),
}

/**
 * Galeria de fotos com setas, deslizar com o dedo (ou mouse) e setas do teclado.
 * Não sai da página: troca a foto ali mesmo.
 */
export default function Galeria({ fotos, alt, inicio = 0, onTrocar, grande = false }) {
  const total = fotos.length
  const [[i, dir], setEstado] = useState([inicio % total, 0])

  const ir = (passo) => {
    const novo = (i + passo + total) % total
    setEstado([novo, passo])
    onTrocar?.(novo)
  }

  // Pré-carrega a próxima e a anterior para a troca ser instantânea
  useEffect(() => {
    if (total < 2) return
    ;[(i + 1) % total, (i - 1 + total) % total].forEach((k) => {
      const img = new Image()
      img.decoding = 'async'
      img.src = fotos[k]
    })
  }, [i, fotos, total])

  const aoTeclar = (e) => {
    if (e.key === 'ArrowRight') { e.preventDefault(); ir(1) }
    if (e.key === 'ArrowLeft') { e.preventDefault(); ir(-1) }
  }

  return (
    <div
      className={`galeria ${grande ? 'galeria-grande' : ''}`}
      role="region"
      aria-roledescription="carrossel"
      aria-label={`Fotos: ${alt}`}
      onKeyDown={aoTeclar}
    >
      <AnimatePresence initial={false} custom={dir}>
        <motion.img
          key={i}
          src={fotos[i]}
          alt={`${alt}, foto ${i + 1} de ${total}`}
          className="galeria-foto"
          custom={dir}
          variants={variantes}
          initial="entra"
          animate="centro"
          exit="sai"
          transition={{ x: { type: 'spring', stiffness: 320, damping: 34 }, opacity: { duration: 0.2 } }}
          drag={total > 1 ? 'x' : false}
          dragConstraints={{ left: 0, right: 0 }}
          dragElastic={0.25}
          dragMomentum={false}
          onDragEnd={(_, { offset, velocity }) => {
            const forca = offset.x + velocity.x * 0.2
            if (forca < -60) ir(1)
            else if (forca > 60) ir(-1)
          }}
          draggable={false}
          loading={i === 0 ? 'lazy' : 'eager'}
          decoding="async"
          width="720"
          height="1280"
        />
      </AnimatePresence>

      {total > 1 && (
        <>
          <button type="button" className="galeria-seta galeria-ant" onClick={() => ir(-1)} aria-label="Foto anterior">
            <CaretLeft size={grande ? 28 : 24} weight="bold" aria-hidden="true" />
          </button>
          <button type="button" className="galeria-seta galeria-prox" onClick={() => ir(1)} aria-label="Próxima foto">
            <CaretRight size={grande ? 28 : 24} weight="bold" aria-hidden="true" />
          </button>
          <span className="galeria-contador" aria-live="polite">
            {i + 1} / {total}
          </span>
          <span className="galeria-barra" aria-hidden="true">
            <span style={{ width: `${((i + 1) / total) * 100}%` }} />
          </span>
        </>
      )}
    </div>
  )
}
