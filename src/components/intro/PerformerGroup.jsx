import { motion, useTransform } from 'motion/react'
import Performer from './Performer'

export default function PerformerGroup({ side, performers, progress }) {
  const direction = side === 'left' ? -1 : 1
  
const x = useTransform(
  progress,
  [0, 0.20, 0.45, 0.75, 1],
  [
    '0vw',
    `${direction * 5}vw`,
    `${direction * 35}vw`,
    `${direction * 76}vw`,
    `${direction * 118}vw`
  ],
)

const y = useTransform(
  progress,
  [0, 0.45, 0.75, 1],
  ['0vh', '-0.5vh', '1vh', '3vh']
)

const scale = useTransform(
  progress,
  [0, 0.3, 0.7, 1],
  [1, 1.03, 1.08, 1.15]
)

const rotateY = useTransform(
  progress,
  [0, 0.35, 0.82, 1],
  [0, direction * -1, direction * -5, direction * -8]
)

const opacity = useTransform(
  progress,
  [0, 0.7, 0.95, 1],
  [1, 1, 0.3, 0]
)

  return (
    <motion.div
      className={`intro-performer-group intro-performer-group--${side}`}
      style={{ x, y, scale, rotateY, opacity }}
      aria-hidden="true"
    >
      <div className="intro-performer-group__parallax">
        {performers.map((performer) => <Performer key={performer.id} performer={performer} />)}
      </div>
    </motion.div>
  )
}
