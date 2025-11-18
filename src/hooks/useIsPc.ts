import { useState, useEffect } from 'react';

const useIsPc = (): boolean => {
  const [isPc, setIsPc] = useState<boolean>(true); // Default to PC

  useEffect(() => {
    const handleResize = () => {
      setIsPc(window.innerWidth >= 768); // You can adjust this breakpoint as needed
    };

    // Set initial device type
    handleResize();

    window.addEventListener('resize', handleResize);

    return () => {
      window.removeEventListener('resize', handleResize);
    };
  }, []);

  return isPc;
};

export default useIsPc;
