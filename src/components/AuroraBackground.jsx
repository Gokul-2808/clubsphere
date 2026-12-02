
import { motion } from 'motion/react'

const particles = Array.from({ length: 35 }, (_, index) => ({
  id: index,
  left: `${(index * 47 + 13) % 100}%`,
  top: `${(index * 61 + 9) % 100}%`,
  delay: `${(index % 9) * 0.7}s`,
  duration: `${9 + (index % 8)}s`,
  size: `${2 + (index % 3)}px`,
}))

export default function AuroraBackground() {
  return (
    <div className="aurora-background" aria-hidden="true">

      {/* Rotating gradient atmosphere */}
      <div className="aurora-rotator">
        <div className="aurora-color aurora-purple" />
        <div className="aurora-color aurora-blue" />
        <div className="aurora-color aurora-pink" />
      </div>

      {/* Moving light waves */}
      <div className="aurora-wave aurora-wave-one" />
      <div className="aurora-wave aurora-wave-two" />

      {/* Atmospheric glow */}
      <div className="aurora-center-glow" />

      {/* Floating particles */}
      <div className="aurora-particles">
        {particles.map((particle) => (
          <motion.span
            key={particle.id}
            className="aurora-particle"
            style={{
              left: particle.left,
              top: particle.top,
              width: particle.size,
              height: particle.size,
            }}
            animate={{
              y: [0, -35, 0],
              x: [0, 12, -8, 0],
              opacity: [0.15, 0.8, 0.2],
              scale: [1, 1.5, 1],
            }}
            transition={{
              duration: Number.parseFloat(particle.duration),
              delay: Number.parseFloat(particle.delay),
              repeat: Infinity,
              ease: 'easeInOut',
            }}
          />
        ))}
      </div>

      {/* Subtle texture */}
      <div className="aurora-noise" />

    </div>
  )
}
