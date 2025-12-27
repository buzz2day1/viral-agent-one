import { useEffect, useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';

interface Trail {
  id: number;
  x: number;
  y: number;
}

const CustomCursor = () => {
  const [position, setPosition] = useState({ x: 0, y: 0 });
  const [trails, setTrails] = useState<Trail[]>([]);
  const [isVisible, setIsVisible] = useState(false);
  const [isHovering, setIsHovering] = useState(false);
  const [isMobile, setIsMobile] = useState(false);

  useEffect(() => {
    // Disable custom cursor only on touch-first devices
    const checkMobile = () => {
      const coarse = window.matchMedia?.('(pointer: coarse)')?.matches ?? false;
      const touchPoints = navigator.maxTouchPoints > 0;
      setIsMobile(coarse || touchPoints);
    };
    checkMobile();
    window.addEventListener('resize', checkMobile);

    if (isMobile) return;

    // Hide default cursor (desktop + fine pointer only)
    const style = document.createElement('style');
    style.id = 'custom-cursor-style';
    style.textContent = `
      @media (min-width: 769px) and (pointer: fine) {
        html, body, *, *::before, *::after, a, button, input, textarea, select, [role="button"], [data-cursor-hover] {
          cursor: none !important;
        }
      }
    `;
    document.head.appendChild(style);

    let trailId = 0;
    let lastTrailTime = 0;

    const updatePosition = (e: MouseEvent) => {
      setPosition({ x: e.clientX, y: e.clientY });
      setIsVisible(true);

      // Throttle trail creation for performance
      const now = Date.now();
      if (now - lastTrailTime > 30) {
        const newTrail: Trail = {
          id: trailId++,
          x: e.clientX,
          y: e.clientY,
        };
        setTrails(prev => [...prev.slice(-6), newTrail]);
        lastTrailTime = now;
      }
    };

    const handleMouseEnter = () => setIsVisible(true);
    const handleMouseLeave = () => setIsVisible(false);

    const handleHover = (e: MouseEvent) => {
      const target = e.target as HTMLElement;
      const isClickable = target.closest('a, button, [role="button"], input, textarea, select, [data-cursor-hover]');
      setIsHovering(!!isClickable);
    };

    window.addEventListener('mousemove', updatePosition, { passive: true });
    window.addEventListener('mouseenter', handleMouseEnter);
    window.addEventListener('mouseleave', handleMouseLeave);
    document.addEventListener('mouseover', handleHover);

    return () => {
      window.removeEventListener('mousemove', updatePosition);
      window.removeEventListener('mouseenter', handleMouseEnter);
      window.removeEventListener('mouseleave', handleMouseLeave);
      document.removeEventListener('mouseover', handleHover);
      window.removeEventListener('resize', checkMobile);
      // Remove the style when component unmounts
      const existingStyle = document.getElementById('custom-cursor-style');
      if (existingStyle) {
        existingStyle.remove();
      }
    };
  }, [isMobile]);

  if (isMobile) return null;

  return (
    <>
      
      {/* Trail particles */}
      <div className="fixed inset-0 pointer-events-none z-[9997]">
        <AnimatePresence mode="popLayout">
          {trails.map((trail, index) => (
            <motion.div
              key={trail.id}
              initial={{ opacity: 0.5, scale: 1 }}
              animate={{ opacity: 0, scale: 0.2 }}
              exit={{ opacity: 0 }}
              transition={{ duration: 0.4, ease: 'easeOut' }}
              className="absolute rounded-full"
              style={{
                left: trail.x - 3,
                top: trail.y - 3,
                width: 6,
                height: 6,
                backgroundColor: `rgba(57, 255, 20, ${0.2 + index * 0.05})`,
                boxShadow: `0 0 ${4 + index}px rgba(57, 255, 20, 0.4)`,
              }}
            />
          ))}
        </AnimatePresence>
      </div>

      {/* Main cursor */}
      <motion.div
        className="fixed pointer-events-none z-[9999]"
        animate={{
          x: position.x - (isHovering ? 20 : 8),
          y: position.y - (isHovering ? 20 : 8),
          opacity: isVisible ? 1 : 0,
        }}
        transition={{
          type: 'spring',
          stiffness: 600,
          damping: 30,
          mass: 0.3,
        }}
      >
        <motion.div
          animate={{
            width: isHovering ? 40 : 16,
            height: isHovering ? 40 : 16,
          }}
          transition={{ duration: 0.15 }}
          className="rounded-full"
          style={{
            backgroundColor: isHovering ? 'rgba(57, 255, 20, 0.15)' : '#39FF14',
            border: isHovering ? '2px solid #39FF14' : 'none',
            boxShadow: isHovering 
              ? '0 0 25px rgba(57, 255, 20, 0.6), inset 0 0 15px rgba(57, 255, 20, 0.2)'
              : '0 0 15px rgba(57, 255, 20, 0.7), 0 0 30px rgba(57, 255, 20, 0.3)',
          }}
        />
      </motion.div>

      {/* Outer ring */}
      <motion.div
        className="fixed pointer-events-none z-[9998] rounded-full border border-primary/20"
        animate={{
          x: position.x - 16,
          y: position.y - 16,
          opacity: isVisible && !isHovering ? 0.4 : 0,
        }}
        transition={{
          type: 'spring',
          stiffness: 200,
          damping: 20,
        }}
        style={{ width: 32, height: 32 }}
      />
    </>
  );
};

export default CustomCursor;
