import { useState } from 'react'

export function BottomDrawer({ isOpen, children, title }) {
  const [state, setState] = useState('min')
  const [startY, setStartY] = useState(0)
  const [currentY, setCurrentY] = useState(0)
  const [isDragging, setIsDragging] = useState(false)

  const heights = { min: 120, mid: '50%', max: '85%' }
  const getHeight = () => heights[state]

  const handleTouchStart = (e) => {
    setIsDragging(true)
    setStartY(e.touches[0].clientY)
  }

  const handleTouchMove = (e) => {
    if (!isDragging) return
    setCurrentY(e.touches[0].clientY - startY)
  }

  const handleTouchEnd = () => {
    if (currentY < -50) {
      setState((s) => (s === 'min' ? 'mid' : s === 'mid' ? 'max' : 'max'))
    } else if (currentY > 50) {
      setState((s) => (s === 'max' ? 'mid' : s === 'mid' ? 'min' : 'min'))
    }
    setCurrentY(0)
    setIsDragging(false)
  }

  const cycleState = () => {
    setState((s) => (s === 'min' ? 'mid' : s === 'mid' ? 'max' : 'min'))
  }

  return (
    <div
      className={`fixed bottom-0 left-0 right-0 bg-zinc-900 rounded-t-3xl transition-transform duration-300 ease-out z-40 ${
        isOpen ? 'translate-y-0' : 'translate-y-full'
      }`}
      style={{ height: getHeight() }}
      onTouchStart={handleTouchStart}
      onTouchMove={handleTouchMove}
      onTouchEnd={handleTouchEnd}
    >
      <div
        className="flex justify-center py-3 cursor-pointer"
        onClick={cycleState}
      >
        <div className="w-12 h-1.5 bg-zinc-700 rounded-full" />
      </div>

      <div className="flex items-center justify-between px-4 pb-2">
        <h3 className="text-white font-semibold">{title}</h3>
        <span className="text-zinc-500 text-xs uppercase">{state}</span>
      </div>

      <div className="px-4 overflow-y-auto" style={{ height: 'calc(100% - 60px)' }}>
        {children}
      </div>
    </div>
  )
}

export default BottomDrawer
