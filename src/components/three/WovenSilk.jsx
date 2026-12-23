import { useWebGL } from '../../hooks/useWebGL';
import React, { useEffect, useMemo, useRef, useState } from 'react';
import { Canvas, useFrame, useThree } from '@react-three/fiber';
import * as THREE from 'three';
import { useReducedMotion } from '../../hooks/useReducedMotion';

// UVs stay fixed to the fabric as the pleats travel along the warp.
const vertex = `
  uniform float time;
  uniform float aspect;
  uniform float hero;
  uniform vec2 touch;
  varying vec2 weave;
  varying vec3 surface;
  void main() {
    float u = uv.x, v = uv.y;
    float a = min(aspect, 8.);
    float t = time * .52;
    float fold = (u - .5) * a * 5. + v * .95 + .67 * sin(v * 3. + t - u * 6.) + t;
    float z = .16 * sin(fold) + .045 * sin(2.2 * fold + .9)
      + .022 * sin(fold * 3. + v + t) + .09 * cos(u * 11. - t);
    float pull = exp(-14. * pow(abs(u - .5 - touch.x * .45), 2.));
    z += pull * touch.y * .19;
    float edge = .19 * sin(7. * u + t) + .09 * cos(13. * u - t)
      + .55 * pow(u, 5.) + .28 * pow(1. - u, 4.);
    float x = (u - .5) * 2.34 * aspect;
    float y = mix((v - .5) * 2.55 + .24 * sin(u * 6. + t),
      -1.46 + 1.32 * v + edge - 1.1 * (1.-v)*(1.-v) + .11 * touch.y * pull, hero);
    y += .15 * z;
    vec4 view = modelViewMatrix * vec4(x,y,z,1.);
    surface = view.xyz;
    weave = vec2(u * aspect, v);
    gl_Position = projectionMatrix * view;
  }
`;

const fragment = `
  uniform vec3 dye;
  uniform vec3 thread;
  uniform float time;
  uniform float hero;
  varying vec2 weave;
  varying vec3 surface;
  float stripe(float y,float center,float width) {
    float blur = max(.001,fwidth(y)*.65);
    return 1. - smoothstep(width-blur,width+blur,abs(y-center));
  }
  float blossom(vec2 p) {
    vec2 s = abs(p);
    float d = s.x + s.y;
    float petals = max(s.x,s.y) + .5 * min(s.x,s.y);
    return max(stripe(d,.40,.03), max(stripe(petals,.205,.038),1.-smoothstep(.055,.085,d)));
  }
  void main() {
    vec3 n = normalize(cross(dFdx(surface),dFdy(surface)));
    vec3 eye = normalize(-surface);
    vec3 light = normalize(vec3(-.58,.64,.78));
    float diffuse = max(dot(n,light),0.);
    float shine = pow(max(dot(n,normalize(light+eye)),0.),24.);
    float rim = pow(1.-abs(dot(n,eye)),2.);
    float x = weave.x;
    float y = mix(weave.y,1.-weave.y,hero);
    float band = stripe(y,.035,.009) + stripe(y,.062,.004)
      + stripe(y,.235,.007) + stripe(y,.259,.004);
    vec2 tile = vec2(fract(x*8.)-.5, (y-.15)*5.9);
    float brocade = max(blossom(tile),stripe(abs(tile.x)+abs(tile.y),.57,.045));
    float teeth = step(.27,y) * (1.-smoothstep(.275,.285,y-abs(fract(x*16.)-.5)*.18));
    vec2 field = vec2(x*4., (y-.41)*3.);
    field.x += mod(floor(field.y),2.)*.5;
    float scatter = blossom((fract(field)-.5)*2.6)*step(.41,y);
    float mask = clamp(band + brocade + teeth + scatter,0.,1.);
    float fibre = .96 + .04 * sin(gl_FragCoord.y * 3.0)
      + .035 * sin(gl_FragCoord.x * 2.35 + y*9.);
    vec3 silk = dye * (.18 + diffuse * 1.06) + vec3(.20,.12,.08)*shine + .11*rim;
    float gleam = pow(.5 + .5*cos(11.*x + time * .85 + 1.6*y),5.);
    vec3 gold = thread * (.32 + diffuse*.83 + gleam*.56) + shine*.32;
    gl_FragColor = vec4(mix(silk,gold,mask)*fibre,1.);
    #include <colorspace_fragment>
  }
`;

function Cloth({ hero, colour, target }) {
  const material = useRef(null);
  const invalidate = useThree(state => state.invalidate);
  const uniforms = useMemo(() => ({
    time: { value: 0 }, aspect: { value: 1 }, touch: { value: new THREE.Vector2() },
    hero: { value: Number(hero) }, dye: { value: new THREE.Color() },
    thread: { value: new THREE.Color('#efbb64') },
  }), [hero]);
  useEffect(() => {
    material.current.uniforms.dye.value.set(colour);
    invalidate();
  }, [colour, invalidate]);
  useFrame(({ size }, delta) => {
    const live = material.current.uniforms;
    live.time.value += Math.min(delta, .05);
    live.aspect.value = size.width / size.height;
    live.touch.value.lerp(target.current, 1 - Math.exp(-delta*5));
  });
  return (
    <mesh frustumCulled={false}>
      <planeGeometry args={[2, 2, 192, 48]} />
      <shaderMaterial ref={material} uniforms={uniforms} vertexShader={vertex} fragmentShader={fragment} side={THREE.DoubleSide} />
    </mesh>
  );
}

class CanvasBoundary extends React.Component {
  state = { failed: false };
  static getDerivedStateFromError() { return { failed: true }; }
  render() { return this.state.failed ? this.props.fallback : this.props.children; }
}

export default function WovenSilk({ hero = false, colour, paused = false }) {
  const root = useRef(null);
  const target = useRef(new THREE.Vector2());
  const reduced = useReducedMotion();
  const [visible, setVisible] = useState(false);
  const [ready, setReady] = useState(false);
  const supported = useWebGL();
  useEffect(() => {
    const node = root.current;
    const area = hero ? node.closest('section') : node;
    const observe = new IntersectionObserver(([entry]) => {
      setVisible(entry.isIntersecting);
      if (entry.isIntersecting) setReady(true);
    });
    observe.observe(node);
    const move = e => {
      const rect = area.getBoundingClientRect();
      target.current.set(2*(e.clientX-rect.left)/rect.width-1, 1-2*(e.clientY-rect.top)/rect.height);
    };
    const reset = () => target.current.set(0,0);
    area.addEventListener('pointermove', move);
    area.addEventListener('pointerleave', reset);
    return () => {
      observe.disconnect();
      area.removeEventListener('pointermove', move);
      area.removeEventListener('pointerleave', reset);
    };
  }, [hero]);

  const fallback = <div className={hero ? 'silk-still silk-still-edge' : 'silk-still'} style={{backgroundColor:colour}} />;
  return (
    <div ref={root} aria-hidden="true" className={hero ? 'silk-hem' : 'absolute inset-0'}>
      {!ready || !supported || reduced ? fallback : (
        <CanvasBoundary fallback={fallback}>
          <Canvas dpr={[1,1.4]} frameloop={visible && !paused ? 'always' : 'demand'}
            camera={{position:[0,0,3],fov:36.87}} gl={{alpha:true,antialias:true,powerPreference:'low-power'}}
            fallback={fallback}>
            <Cloth hero={hero} colour={colour} target={target} />
          </Canvas>
        </CanvasBoundary>
      )}
    </div>
  );
}
