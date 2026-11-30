import { useEffect, useRef } from 'react';
import PropTypes from 'prop-types';

const ScrollReveal = ({ children, animation = 'fade-up', delay = 0, className = '' }) => {
  const ref = useRef(null);

  useEffect(() => {
    const el = ref.current;
    if (!el) return;

    const observer = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) {
          el.style.animationDelay = `${delay}s`;
          el.classList.add('scroll-visible');
          observer.unobserve(el);
        }
      },
      { threshold: 0.15 }
    );

    observer.observe(el);
    return () => observer.disconnect();
  }, [delay]);

  return (
    <div ref={ref} className={`scroll-reveal ${animation} ${className}`}>
      {children}
    </div>
  );
};

ScrollReveal.propTypes = {
  children: PropTypes.node,
  animation: PropTypes.string,
  delay: PropTypes.number,
  className: PropTypes.string,
};

export default ScrollReveal;
