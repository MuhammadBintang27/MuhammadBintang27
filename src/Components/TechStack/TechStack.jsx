import { Suspense, useCallback, useEffect, useMemo, useRef, useState } from 'react';
import ScrollLineDivider from '../Professional/SectionDivider/ScrollLineDivider';
import * as THREE from 'three';
import { motion } from 'framer-motion';
import { Canvas, useFrame, useThree } from '@react-three/fiber';
import { RoundedBox, Text, useTexture } from '@react-three/drei';
import { play } from '../Elements/sound';
import { TECH_STACK_BASE, TECH_STACK_COLORS } from '../../data/techStackData';

const buildTechKeys = (theme) => {
  const colors = TECH_STACK_COLORS[theme] || TECH_STACK_COLORS.professional;

  return TECH_STACK_BASE.map((skill, index) => {
    const columns = 4;
    const rows = 6;
    const row = Math.floor(index / columns);
    const col = index % columns;
    const xSpacing = 1.03;
    const ySpacing = 0.88;
    const rowOffsets = [0.21, 0.13, 0.05, -0.04, -0.13, -0.23];
    const variation = ((index * 37) % 100) / 100;
    const signedVariation = (((index * 53) % 100) / 100) - 0.5;
    const zVariation = (((index * 71) % 100) / 100) - 0.5;

    return {
      ...skill,
      color: colors[skill.name],
      position: [
        (col - 1.5) * xSpacing + rowOffsets[row],
        ((rows - 1) / 2 - row) * ySpacing,
        0,
      ],
      restHeight: 0.042 + variation * 0.014,
      hoverDepth: -0.062 - variation * 0.008,
      tilt: [
        signedVariation * 0.028,
        signedVariation * 0.017,
        zVariation * 0.012,
      ],
      iconSize: 0.34 + variation * 0.04,
    };
  });
};

const THEME_STYLES = {
  professional: {
    sectionBg: 'bg-[#101117]',
    eyebrow: 'text-cyan-100/62',
    heading: 'text-[#e8e0c2]',
    headingFont: '',
    headingSize: 'text-[clamp(2.3rem,7vw,6.2rem)]',
    hintLabel: 'text-cyan-300/80',
    hintTitle: 'text-white',
    hintBody: 'text-slate-300',
    fog: '#101117',
  },
  playful: {
    sectionBg: 'bg-[#F2E1C4]',
    eyebrow: 'text-[#D68C0A] font-modak tracking-wide',
    heading: 'text-[#E5301E]',
    headingFont: 'font-mouse [-webkit-text-stroke:2px_#FFFDF8] [paint-order:stroke_fill]',
    headingSize: 'text-[clamp(3.2rem,12vw,9rem)]',
    hintLabel: 'text-[#D68C0A]',
    hintTitle: 'text-[#241A12]',
    hintBody: 'text-[#4A3220]',
    fog: '#F2E1C4',
  },
};

// delta is clamped: in demand/never frameloop the first frame after an idle
// period gets the whole idle time as delta, which would snap instead of ease.
const damp = (current, target, delta, speed = 8) => (
  THREE.MathUtils.lerp(current, target, 1 - Math.exp(-speed * Math.min(delta, 1 / 30)))
);

// Same easing as `damp`, but skips the lerp/exp math once a value is already
// within EPS of its target — avoids paying for 7 damp() calls x 24 keycaps
// every frame while the scene is idle (no hover in progress).
// 0.001 (not 0.0001): the last 0.001 of easing is invisible but cost ~2s of
// full-canvas renders after every hover.
const DAMP_EPS = 0.001;
const dampTo = (current, target, delta, speed = 8) => (
  Math.abs(current - target) < DAMP_EPS ? target : damp(current, target, delta, speed)
);

// `pointer: coarse` = touch-primary input (no real hover), used to switch
// the keycap interaction model from hover to tap-to-select. (An earlier
// version also used hardwareConcurrency to drop shadows/AA/dpr on "low-power"
// devices, but that heuristic misfires on plenty of normal phones and made
// the scene visibly worse — removed; render quality is now the same on
// every device.)
const detectDeviceProfile = () => {
  if (typeof window === 'undefined') return { isTouch: false };
  const isTouch = window.matchMedia?.('(pointer: coarse)').matches ?? false;
  return { isTouch };
};

const Keycap = ({ skill, isSelected, isHovered, onHoverChange, isTouch, requestShadowUpdate }) => {
  const groupRef = useRef(null);
  const capBodyMaterialRef = useRef(null);
  const capTopMaterialRef = useRef(null);
  const housingMaterialRef = useRef(null);
  const invalidate = useThree((state) => state.invalidate);
  const texture = useTexture(skill.icon || '/tech/github.svg');
  const topColor = useMemo(() => new THREE.Color(skill.color), [skill.color]);
  const bodyColor = useMemo(() => {
    const base = new THREE.Color(skill.color);
    return base.lerp(new THREE.Color('#0b1220'), 0.36);
  }, [skill.color]);
  const handleHoverStart = (event) => {
    event.stopPropagation();
    onHoverChange(skill);
  };
  // Touch devices don't get pointerover/pointerout, only a tap. Toggle
  // selection instead of "hovering": tap once to select, tap the same
  // keycap again to deselect.
  const handleTap = (event) => {
    event.stopPropagation();
    onHoverChange(isHovered ? null : skill);
  };

  const handleHoverEnd = (event) => {
    event.stopPropagation();
    onHoverChange(null);
  };

  useEffect(() => {
    if (skill.icon) {
      texture.colorSpace = THREE.SRGBColorSpace;
      texture.needsUpdate = true;
    }
  }, [skill.icon, texture]);

  useFrame((_, delta) => {
    if (
      !groupRef.current
      || !capBodyMaterialRef.current
      || !capTopMaterialRef.current
      || !housingMaterialRef.current
    ) {
      return;
    }

    const targetDepth = isHovered ? skill.hoverDepth : skill.restHeight;
    const targetRotationX = isHovered ? skill.tilt[0] * 0.22 : skill.tilt[0];
    const targetRotationY = isHovered ? skill.tilt[1] * 0.22 : skill.tilt[1];
    const targetRotationZ = isHovered ? skill.tilt[2] * 0.12 : skill.tilt[2];
    const targetGlow = isHovered ? 0.24 : isSelected ? 0.14 : 0.06;
    const targetBodyGlow = isHovered ? 0.18 : isSelected ? 0.1 : 0.04;
    const targetHousingGlow = isHovered ? 0.06 : 0.025;

    const nextZ = dampTo(groupRef.current.position.z, targetDepth, delta, 12);
    const nextRotX = dampTo(groupRef.current.rotation.x, targetRotationX, delta, 10);
    const nextRotY = dampTo(groupRef.current.rotation.y, targetRotationY, delta, 10);
    const nextRotZ = dampTo(groupRef.current.rotation.z, targetRotationZ, delta, 10);
    const nextGlow = dampTo(capTopMaterialRef.current.emissiveIntensity, targetGlow, delta, 8);
    const nextBodyGlow = dampTo(capBodyMaterialRef.current.emissiveIntensity, targetBodyGlow, delta, 8);
    const nextHousingGlow = dampTo(housingMaterialRef.current.emissiveIntensity, targetHousingGlow, delta, 8);

    groupRef.current.position.z = nextZ;
    groupRef.current.rotation.x = nextRotX;
    groupRef.current.rotation.y = nextRotY;
    groupRef.current.rotation.z = nextRotZ;
    capTopMaterialRef.current.emissiveIntensity = nextGlow;
    capBodyMaterialRef.current.emissiveIntensity = nextBodyGlow;
    housingMaterialRef.current.emissiveIntensity = nextHousingGlow;

    // Canvas runs frameloop="demand": keep requesting frames while any
    // damp target hasn't been reached yet, otherwise the transition
    // freezes mid-way on the next idle frame instead of easing out.
    const settled = nextZ === targetDepth
      && nextRotX === targetRotationX
      && nextRotY === targetRotationY
      && nextRotZ === targetRotationZ
      && nextGlow === targetGlow
      && nextBodyGlow === targetBodyGlow
      && nextHousingGlow === targetHousingGlow;
    if (!settled) {
      invalidate();
      // The key light's shadow map has autoUpdate off (see TechStack), so
      // it has to be told explicitly to re-render while this cap's depth/
      // tilt is still moving, otherwise its shadow freezes mid-motion.
      requestShadowUpdate();
    }
  });

  return (
    // Start at the rest pose (same reason as the keyboard group): otherwise all
    // 24 caps ease in on first activation = ~40 janky frames right after scroll.
    <group
      ref={groupRef}
      position={[skill.position[0], skill.position[1], skill.restHeight]}
      rotation={skill.tilt}
    >
      <RoundedBox
        args={[1.0, 1.0, 0.24]}
        radius={0.105}
        smoothness={3}
        position={[0, 0, -0.18]}
        receiveShadow
      >
        <meshStandardMaterial
          ref={housingMaterialRef}
          color="#050a14"
          emissive="#02060f"
          emissiveIntensity={0.025}
          metalness={0.06}
          roughness={0.9}
        />
      </RoundedBox>

      <RoundedBox
        args={[0.86, 0.86, 0.44]}
        radius={0.125}
        smoothness={3}
        position={[0, 0, 0.1]}
        castShadow
        receiveShadow
      >
        <meshStandardMaterial
          ref={capBodyMaterialRef}
          color={bodyColor}
          emissive={bodyColor}
          emissiveIntensity={0.04}
          metalness={0.04}
          roughness={0.76}
        />
      </RoundedBox>

      <RoundedBox
        args={[0.72, 0.72, 0.22]}
        radius={0.09}
        smoothness={3}
        position={[0, 0, 0.34]}
        receiveShadow
      >
        <meshStandardMaterial
          ref={capTopMaterialRef}
          color={topColor}
          emissive={topColor}
          emissiveIntensity={0.06}
          metalness={0.03}
          roughness={0.62}
        />
      </RoundedBox>

      <mesh
        position={[0, 0, 0.2]}
        onPointerOver={isTouch ? undefined : handleHoverStart}
        onPointerMove={isTouch ? undefined : handleHoverStart}
        onPointerOut={isTouch ? undefined : handleHoverEnd}
        onClick={isTouch ? handleTap : () => play('key')}
      >
        <boxGeometry args={[0.8, 0.8, 0.88]} />
        <meshBasicMaterial transparent opacity={0} depthWrite={false} />
      </mesh>

      {skill.icon ? (
        <mesh
          position={[0, 0, 0.47]}
          rotation={[-0.08, 0.01, skill.tilt[2] * 0.2]}
          renderOrder={10}
          raycast={() => null}
        >
          <planeGeometry args={[skill.iconSize, skill.iconSize]} />
          <meshBasicMaterial
            map={texture}
            transparent
            toneMapped={false}
            side={THREE.DoubleSide}
            depthWrite={false}
            depthTest={false}
          />
        </mesh>
      ) : (
        <Text
          position={[0, 0, 0.48]}
          fontSize={0.148}
          maxWidth={0.72}
          color="#f9fafb"
          anchorX="center"
          anchorY="middle"
          outlineWidth={0.011}
          outlineColor="#111827"
          depthOffset={-1}
          raycast={() => null}
        >
          {skill.short}
        </Text>
      )}
    </group>
  );
};

const KeyboardScene = ({ techKeys, hoveredSkill, onHoverChange, isTouch, requestShadowUpdate }) => {
  const keyboardRef = useRef(null);
  const { viewport, invalidate, advance } = useThree();
  const keyboardScale = viewport.width < 5.6 ? 0.7 : viewport.width < 7 ? 0.82 : 0.93;
  const baseX = keyboardScale < 0.8 ? 0.46 : 0.44;
  const baseY = keyboardScale < 0.8 ? 0.3 : 0.24;

  // The key light's shadow map only updates on request (see TechStack).
  // Bake it once this scene's meshes exist post-Suspense, and render that
  // first real frame right now (advance works even while frameloop is
  // 'never'): this runs at idle-mount, so the ~130ms first-frame cost
  // (shadow pass + GPU upload) no longer lands mid-scroll.
  useEffect(() => {
    requestShadowUpdate();
    advance(performance.now());
  }, [requestShadowUpdate, advance]);

  useFrame((state, delta) => {
    if (!keyboardRef.current) {
      return;
    }

    const targetRotationX = -1.14 + state.mouse.y * 0.06;
    const targetRotationY = 0.26 + state.mouse.x * 0.09;
    const targetRotationZ = 0.34 - state.mouse.x * 0.025;
    const targetX = baseX + state.mouse.x * 0.12;
    const targetY = baseY + state.mouse.y * 0.06;

    const nextRotX = dampTo(keyboardRef.current.rotation.x, targetRotationX, delta, 4);
    const nextRotY = dampTo(keyboardRef.current.rotation.y, targetRotationY, delta, 4);
    const nextRotZ = dampTo(keyboardRef.current.rotation.z, targetRotationZ, delta, 4);
    const nextX = dampTo(keyboardRef.current.position.x, targetX, delta, 3);
    const nextY = dampTo(keyboardRef.current.position.y, targetY, delta, 3);

    keyboardRef.current.rotation.x = nextRotX;
    keyboardRef.current.rotation.y = nextRotY;
    keyboardRef.current.rotation.z = nextRotZ;
    keyboardRef.current.position.x = nextX;
    keyboardRef.current.position.y = nextY;

    // Same reasoning as Keycap: frameloop="demand" needs an explicit
    // invalidate() while the mouse-parallax tilt is still easing in,
    // otherwise it freezes as soon as the pointer stops moving.
    const settled = nextRotX === targetRotationX
      && nextRotY === targetRotationY
      && nextRotZ === targetRotationZ
      && nextX === targetX
      && nextY === targetY;
    if (!settled) {
      invalidate();
      requestShadowUpdate();
    }
  });

  return (
    // Start at the rest pose: from the default 0 rotation the keyboard would
    // ease ~1s into place on first view, re-rendering the full-size canvas +
    // shadow pass every frame — the first-view stutter on laptops.
    <group
      ref={keyboardRef}
      scale={keyboardScale}
      rotation={[-1.14, 0.26, 0.34]}
      position={[baseX, baseY, 0]}
    >
      <RoundedBox
        args={[5.08, 6.34, 0.42]}
        radius={0.2}
        smoothness={4}
        position={[0, 0, -0.36]}
        castShadow
        receiveShadow
      >
        <meshStandardMaterial
          color="#060b16"
          metalness={0.08}
          roughness={0.92}
          emissive="#030712"
          emissiveIntensity={0.03}
        />
      </RoundedBox>

      <RoundedBox
        args={[4.62, 5.78, 0.16]}
        radius={0.1}
        smoothness={4}
        position={[0, 0, -0.12]}
        receiveShadow
      >
        <meshStandardMaterial
          color="#040914"
          emissive="#020617"
          emissiveIntensity={0.02}
          metalness={0.04}
          roughness={0.94}
        />
      </RoundedBox>

      {techKeys.map((skill, index) => (
        <Keycap
          key={`${skill.name}-${index}`}
          skill={skill}
          isSelected={hoveredSkill?.name === skill.name}
          isHovered={hoveredSkill?.name === skill.name}
          onHoverChange={onHoverChange}
          isTouch={isTouch}
          requestShadowUpdate={requestShadowUpdate}
        />
      ))}
    </group>
  );
};

// Canvas runs frameloop="demand" to stay idle when nothing is moving.
// r3f only auto-invalidates on store/prop changes, but pointer position
// (`state.mouse`) is mutated in place on every native pointer event, so
// mouse-parallax and hover/tap need an explicit invalidate() here or the
// scene freezes as soon as `frameloop` stops being 'always'.
const CANVAS_ACTIVITY_EVENTS = ['pointermove', 'pointerdown', 'pointerup', 'pointercancel'];

const InvalidateOnPointerActivity = () => {
  const { invalidate, gl } = useThree();

  useEffect(() => {
    const domElement = gl.domElement;
    const handleActivity = () => invalidate();
    CANVAS_ACTIVITY_EVENTS.forEach((type) => domElement.addEventListener(type, handleActivity));
    return () => {
      CANVAS_ACTIVITY_EVENTS.forEach((type) => domElement.removeEventListener(type, handleActivity));
    };
  }, [invalidate, gl]);

  return null;
};

const TechStack = ({ theme = 'professional' }) => {
  const [hoveredSkill, setHoveredSkill] = useState(null);
  useEffect(() => {
    if (hoveredSkill) play('key'); // hovering or tapping presses the cap down
  }, [hoveredSkill]);
  const canvasWrapRef = useRef(null);
  const directionalLightRef = useRef(null);
  // The key light's shadow map is expensive to recompute (a full extra
  // depth pass over every casting/receiving mesh) and was doing it every
  // single frame by default, even while the scene was sitting still. It's
  // switched to manual mode (see the ref callback below) and only told to
  // re-render when something that actually casts a shadow is still moving.
  // Stable identity: KeyboardScene's mount effect depends on it and must not
  // re-run (and re-render the scene) on every TechStack state change.
  const requestShadowUpdate = useCallback(() => {
    if (directionalLightRef.current) {
      directionalLightRef.current.shadow.needsUpdate = true;
    }
  }, []);
  const techKeys = useMemo(() => buildTechKeys(theme), [theme]);
  const styles = THEME_STYLES[theme] || THEME_STYLES.professional;
  // Render the 3D scene only while the section is on screen. Once the user
  // scrolls past it, the WebGL frameloop is fully stopped so it can't steal
  // frames from scroll animations elsewhere on the page.
  const [canvasActive, setCanvasActive] = useState(false);
  // isTouch fires for any coarse-pointer device (all phones/tablets) and
  // switches the keycap interaction model from hover to tap-to-select.
  const [{ isTouch }] = useState(detectDeviceProfile);

  useEffect(() => {
    const node = canvasWrapRef.current;
    if (!node || typeof IntersectionObserver === 'undefined') {
      setCanvasActive(true);
      return undefined;
    }

    const observer = new IntersectionObserver(
      (entries) => {
        setCanvasActive(entries.some((entry) => entry.isIntersecting));
      },
      { rootMargin: '160px' },
    );

    observer.observe(node);
    return () => observer.disconnect();
  }, []);

  // The scene doesn't depend on scroll position, so pause WebGL while the page
  // scrolls: Lenis scrolls on the main thread, and any frame rendered meanwhile
  // shows up as scroll stutter (desktop only — touch uses native scroll).
  // Listens even while the canvas is inactive, so a section scrolled into
  // view mid-scroll is already paused instead of rendering its first frames.
  const [isScrolling, setIsScrolling] = useState(false);
  useEffect(() => {
    let timeoutId;
    const handleScroll = () => {
      setIsScrolling(true);
      window.clearTimeout(timeoutId);
      timeoutId = window.setTimeout(() => setIsScrolling(false), 150);
    };
    window.addEventListener('scroll', handleScroll, { passive: true });
    return () => {
      window.removeEventListener('scroll', handleScroll);
      window.clearTimeout(timeoutId);
    };
  }, []);

  return (
    <>
      {theme === 'professional' && <ScrollLineDivider />}

      <div id="tech-stack" className={styles.sectionBg}>
        {theme === 'playful' ? (
          <header className="pt-16 text-center">
            <motion.p
              initial={{ opacity: 0, y: 14 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, amount: 0.6 }}
              transition={{ duration: 0.4, ease: [0.22, 1, 0.36, 1] }}
              className={`mb-2 text-xs font-semibold uppercase tracking-[0.24em] ${styles.eyebrow}`}
            >
              Skills &amp; Tools
            </motion.p>
            <motion.h2
              initial={{ opacity: 0, y: 30 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, amount: 0.5 }}
              transition={{ duration: 0.6, delay: 0.1, ease: [0.34, 1.56, 0.64, 1] }}
              className={`font-black uppercase leading-[0.9] tracking-[-0.02em] ${styles.headingSize} ${styles.heading} ${styles.headingFont}`}
            >
              Tech Stack
            </motion.h2>
          </header>
        ) : (
          <header className=" pt-16 text-center ">
            <p className={`mb-2 text-xs font-semibold uppercase tracking-[0.24em] ${styles.eyebrow}`}>
              Skills &amp; Tools
            </p>
            <h2 className={`font-black uppercase leading-[0.9] tracking-[-0.02em] ${styles.headingSize} ${styles.heading} ${styles.headingFont}`}>
              Tech Stack
            </h2>
          </header>
        )}

        <motion.section
          initial={{ opacity: 0, y: 30 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, margin: '-80px' }}
          transition={{ duration: 0.8, delay: 0.1 }}
          className="relative isolate h-screen w-full px-2 sm:px-4 overflow-visible flex flex-col justify-center gap-10 lg:block"
        >
      <div className={`pointer-events-none absolute inset-0 -z-10 ${styles.sectionBg}`} />

      <div className="relative z-20 w-full max-w-xl select-text lg:absolute lg:left-[10%] lg:top-1/2 lg:w-[24%] lg:max-w-none lg:-translate-y-1/2 lg:[transform:translateY(-50%)_perspective(1400px)_rotateY(28deg)_rotateX(8deg)_skewY(-6deg)_scaleY(0.9)] lg:origin-left">
        <motion.article
          key={hoveredSkill?.name ?? 'default-copy'}
          initial={{ opacity: 0, x: -18 }}
          animate={{ opacity: 1, x: 0 }}
          transition={{ duration: 0.3, ease: 'easeOut' }}
          className="min-h-[230px] max-w-md lg:max-w-[20rem]"
        >
          <p className={`text-xs uppercase tracking-[0.45em] lg:text-[0.72rem] lg:tracking-[0.55em] ${styles.hintLabel}`}>
            {hoveredSkill ? hoveredSkill.label : 'Hint'}
          </p>

          <h3 className={`mt-4 text-3xl font-semibold sm:text-4xl lg:mt-3 lg:text-[3.4rem] lg:leading-[0.94] ${styles.hintTitle}`}>
            {hoveredSkill ? hoveredSkill.name : (isTouch ? 'Tap a keycap to see details!' : 'Hover over a keycap to see details!')}
          </h3>

          <p className={`mt-5 max-w-sm text-base leading-8 sm:text-lg lg:mt-3 lg:max-w-[17rem] lg:text-[1rem] lg:leading-6 ${styles.hintBody}`}>
            {hoveredSkill
              ? hoveredSkill.description
              : (isTouch
                ? 'Keycaps represent various technologies I have experience with. Tap a keycap to reveal the technology name, category, and a brief description of its role in my skill set.'
                : 'Keycaps represent various technologies I have experience with. Hovering over each keycap reveals the technology name, category, and a brief description of its role in my skill set.')}
          </p>

        </motion.article>
      </div>

      <div ref={canvasWrapRef} className="relative z-10 w-full lg:ml-auto lg:w-[76%] h-[420px] sm:h-[500px] lg:h-full overflow-visible">
        <Canvas
          dpr={[1, 1.35]}
          shadows
          frameloop={canvasActive && !isScrolling ? 'demand' : 'never'}
          // r3f re-measures (and re-renders) on every scroll by default; pointer
          // events use offsetX/Y, so scroll offsets aren't needed.
          resize={{ scroll: false }}
          camera={{ position: [8.9, 4.2, 5.8], fov: 36 }}
          gl={{ antialias: true, alpha: true, powerPreference: 'high-performance' }}
          style={{ width: '100%', height: '100%', touchAction: 'none' }}
          onPointerMissed={() => setHoveredSkill(null)}
        >
          {theme !== 'playful' && <fog attach="fog" args={[styles.fog, 7.4, 17]} />}
          <ambientLight intensity={0.52} />
          <directionalLight
            ref={(light) => {
              if (!light) return;
              directionalLightRef.current = light;
              light.shadow.autoUpdate = false;
            }}
            position={[4.5, 6.5, 5.4]}
            intensity={1.25}
            castShadow
            shadow-mapSize-width={512}
            shadow-mapSize-height={512}
          />
          <pointLight position={[-4.2, 2.8, 2.2]} intensity={0.72} color="#67e8f9" />
          <pointLight position={[4.2, 2.1, 4.4]} intensity={0.5} color="#f59e0b" />
          <pointLight position={[1, 1.4, -3]} intensity={0.2} color="#f8fafc" />

          <InvalidateOnPointerActivity />

          <Suspense fallback={null}>
            <KeyboardScene
              techKeys={techKeys}
              hoveredSkill={hoveredSkill}
              onHoverChange={setHoveredSkill}
              isTouch={isTouch}
              requestShadowUpdate={requestShadowUpdate}
            />
          </Suspense>
        </Canvas>
      </div>
        </motion.section>
      </div>
    </>
  );
};

export default TechStack;