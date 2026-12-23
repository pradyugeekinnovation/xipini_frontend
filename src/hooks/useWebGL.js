import { useEffect, useState } from 'react';

let available;

export function useWebGL() {
  const [enabled, setEnabled] = useState(available ?? false);
  useEffect(() => {
    if (available === undefined) {
      const gl = document.createElement('canvas').getContext('webgl2');
      available = Boolean(gl);
      gl?.getExtension('WEBGL_lose_context')?.loseContext();
    }
    setEnabled(available);
  }, []);
  return enabled;
}
