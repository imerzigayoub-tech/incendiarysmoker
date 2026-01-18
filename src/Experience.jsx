import { OrbitControls, useFBX, useAnimations, Environment, PerspectiveCamera, ContactShadows, Instance, Instances, Html } from '@react-three/drei'
import { useEffect, useRef, useMemo, useState } from 'react'
import { useFrame } from '@react-three/fiber'
import * as THREE from 'three'
import { FBXLoader } from 'three-stdlib'

function Character({ currentAnimation, onLoadComplete }) {
    // 1. Critical Path: Load ONLY the walk model + animation initially
    const model = useFBX('/walk.fbx')
    const { animations: walkAnim } = model

    // Prepare the initial walk clip
    const walkClip = useMemo(() => {
        const clip = walkAnim[0].clone()
        clip.name = 'walk'
        return clip
    }, [walkAnim])

    // Setup the mixer. Initially it only knows about walk.
    // We will dynamically update the 'animationsList' state as we load new FBX files.
    const [animationsList, setAnimationsList] = useState([walkClip])
    const { actions, mixer } = useAnimations(animationsList, model)

    const [loadedCount, setLoadedCount] = useState(1)
    const totalAnims = 15

    // 2. Serial Background Loading
    useEffect(() => {
        const animsToLoad = [
            { name: 'acknowledge', path: '/acknowledging.fbx' },
            { name: 'point', path: '/pointing.fbx' },
            { name: 'twirl', path: '/twirl.fbx' },
            { name: 'shoot', path: '/shoot.fbx' },
            { name: 'breakdance', path: '/breakdance.fbx' },
            { name: 'kick', path: '/kick.fbx' },
            { name: 'uprock', path: '/uprock.fbx' },
            { name: 'butterfly', path: '/butterfly.fbx' },
            { name: 'chapa', path: '/chapa.fbx' },
            { name: 'flair', path: '/flair.fbx' },
            { name: 'flykick', path: '/flykick.fbx' },
            { name: 'jab', path: '/jab.fbx' },
            { name: 'macaco', path: '/macaco.fbx' },
            { name: 'martelo', path: '/martelo.fbx' },
        ]

        const bgManager = new THREE.LoadingManager()
        const loader = new FBXLoader(bgManager)

        // Recursive function to load one by one with delay
        let currentIndex = 0
        let isMounted = true

        const loadNext = () => {
            if (!isMounted) return

            // If finished, notify parent
            if (currentIndex >= animsToLoad.length) {
                onLoadComplete(true)
                return
            }

            const anim = animsToLoad[currentIndex]

            loader.load(anim.path, (fbx) => {
                if (!isMounted) return

                const clip = fbx.animations[0].clone()
                clip.name = anim.name

                // REACTIVE UPDATE: Add clip to the list so useAnimations picks it up
                setAnimationsList(prev => [...prev, clip])

                setLoadedCount(prev => prev + 1)
                currentIndex++

                // Small delay to allow react render cycle to update progress bar
                setTimeout(loadNext, 100)
            })
        }

        // Start the chain
        loadNext()

        return () => { isMounted = false }
    }, []) // Empty dependency array, run once on mount (technically walkAnim/model are stable)

    useEffect(() => {
        const action = actions[currentAnimation]
        if (action) {
            action.reset().fadeIn(0.5).play()
        }

        return () => {
            if (action) action.fadeOut(0.5)
        }
    }, [currentAnimation, actions])

    // Show Loading Screen if not fully loaded
    if (loadedCount < totalAnims) {
        return (
            <Html center>
                <div style={{ color: 'white', textAlign: 'center', fontFamily: 'monospace', background: 'rgba(0,0,0,0.8)', padding: '20px', borderRadius: '10px', minWidth: '300px' }}>
                    <h2>INITIALIZING ASSETS</h2>
                    <div style={{ width: '100%', height: '20px', background: '#333', marginTop: '10px', borderRadius: '4px', overflow: 'hidden' }}>
                        <div style={{ width: `${(loadedCount / totalAnims) * 100}%`, height: '100%', background: '#ff0055', transition: 'width 0.2s' }}></div>
                    </div>
                    <p style={{ marginTop: '10px' }}>Loaded {loadedCount} / {totalAnims} animations</p>
                    <small style={{ color: '#888' }}>Please wait...</small>
                </div>
            </Html>
        )
    }

    return (
        <primitive object={model} scale={0.01} position={[0, 0, 0]} />
    )
}

function City() {
    const windowTexture = useMemo(() => {
        const canvas = document.createElement('canvas')
        canvas.width = 128
        canvas.height = 128
        const ctx = canvas.getContext('2d')

        // Building base color
        ctx.fillStyle = '#222'
        ctx.fillRect(0, 0, 128, 128)

        // Windows
        for (let y = 10; y < 118; y += 14) {
            for (let x = 10; x < 118; x += 12) {
                if (Math.random() > 0.4) {
                    // Warm lights and some cool office lights
                    ctx.fillStyle = Math.random() > 0.8 ? '#aaddff' : '#ffcc88'
                    ctx.globalAlpha = Math.random() * 0.8 + 0.2
                    ctx.fillRect(x, y, 6, 10)
                }
            }
        }
        const tex = new THREE.CanvasTexture(canvas)
        tex.magFilter = THREE.NearestFilter
        tex.wrapS = THREE.RepeatWrapping
        tex.wrapT = THREE.RepeatWrapping
        return tex
    }, [])

    const buildings = useMemo(() => {
        const items = []
        for (let i = -15; i < 15; i++) {
            for (let j = -15; j < 15; j++) {
                if (Math.abs(i) < 2 && Math.abs(j) < 2) continue;
                if (Math.random() > 0.7) continue;

                const height = Math.random() * 8 + 3
                items.push({
                    position: [i * 3 + (Math.random() - 0.5), height / 2, j * 3 + (Math.random() - 0.5)],
                    scale: [1.8, height, 1.8],
                    color: '#222'
                })
            }
        }
        return items
    }, [])

    return (
        <Instances range={buildings.length}>
            <boxGeometry />
            <meshStandardMaterial map={windowTexture} />
            {buildings.map((data, i) => (
                <Instance
                    key={i}
                    position={data.position}
                    scale={data.scale}
                    color={data.color}
                />
            ))}
        </Instances>
    )
}

function Ground() {
    const texture = useMemo(() => {
        const canvas = document.createElement('canvas')
        canvas.width = 512
        canvas.height = 512
        const ctx = canvas.getContext('2d')

        // Asphalt Noise
        for (let i = 0; i < 512; i++) {
            for (let j = 0; j < 512; j++) {
                const noise = Math.random() * 40 // simple variation
                const val = 20 + noise
                ctx.fillStyle = `rgb(${val}, ${val}, ${val})`
                ctx.fillRect(i, j, 1, 1)
            }
        }

        // Add some "wet" patches or lines
        ctx.fillStyle = 'rgba(0,0,0,0.2)'
        for (let k = 0; k < 20; k++) {
            ctx.beginPath();
            ctx.arc(Math.random() * 512, Math.random() * 512, Math.random() * 50, 0, Math.PI * 2);
            ctx.fill();
        }

        const tex = new THREE.CanvasTexture(canvas)
        tex.wrapS = THREE.RepeatWrapping
        tex.wrapT = THREE.RepeatWrapping
        tex.repeat.set(20, 20)
        return tex
    }, [])

    return (
        <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, -0.01, 0]}>
            <planeGeometry args={[100, 100]} />
            <meshStandardMaterial
                map={texture}
                roughness={0.8}
                metalness={0.2}
                color="#666" // Tint it slightly
            />
        </mesh>
    )
}

function Lights() {
    const lightRef = useRef()
    const lightref2 = useRef()

    useFrame((state) => {
        const time = state.clock.getElapsedTime()
        if (lightRef.current) {
            lightRef.current.position.x = Math.sin(time) * 3
            lightRef.current.position.z = Math.cos(time) * 3
        }
        if (lightref2.current) {
            lightref2.current.position.x = Math.sin(time + 2) * -3
            lightref2.current.position.z = Math.cos(time + 2) * -3
        }
    })

    return (
        <>
            <ambientLight intensity={1} />
            {/* Moving Warm Spot */}
            <spotLight
                ref={lightRef}
                position={[3, 4, 3]}
                angle={0.5}
                penumbra={1}
                intensity={20}
                color="#ff4400"
                castShadow
                shadow-bias={-0.0001}
            />
            {/* Moving Cool Spot */}
            <pointLight
                ref={lightref2}
                position={[-3, 4, -3]}
                intensity={10}
                color="#0066ff"
            />
            {/* General Fill - No Shadow needed for fill */}
            <directionalLight position={[-5, 5, 5]} intensity={2} color="#ffffff" />
        </>
    )
}

export default function Experience({ animationName = 'walk' }) {
    return (
        <>
            <PerspectiveCamera makeDefault position={[0, 2, 5]} fov={35} />
            <OrbitControls makeDefault target={[0, 1, 0]} enablePan={true} maxPolarAngle={Math.PI / 2} />

            <Environment preset="night" blur={0.8} background />
            <fog attach="fog" args={['#050505', 5, 20]} />

            <Lights />

            <group position={[0, 0, 0]}>
                <City />
                <Ground />
            </group>

            <Character currentAnimation={animationName} onLoadComplete={() => { }} />
            <ContactShadows resolution={512} scale={10} blur={2} opacity={0.5} far={4} color="#000000" />
        </>
    )
}
