import { Canvas } from '@react-three/fiber'
import { useState, Suspense } from 'react'
import { Loader } from '@react-three/drei'
import Experience from './Experience'

function App() {
  const [animationName, setAnimationName] = useState('walk')

  return (
    <>
      <Canvas
        shadows
        dpr={[1, 1.5]}
        gl={{ powerPreference: 'high-performance', antialias: false }}
        camera={{ position: [0, 0, 5], fov: 30 }}
      >
        <color attach="background" args={['#050505']} />
        <Suspense fallback={null}>
          <Experience animationName={animationName} />
        </Suspense>
      </Canvas>
      <Loader />

      <div className="overlay">
        <header className="header-simple">
          <h1>Incendiary Smoker</h1>
          <p>Interactive 3D Experience</p>
        </header>

        <div className="controls-container">
          <div className="controls-scroll">
            <div className="controls">
              {[
                { id: 'walk', label: 'Walk' },
                { id: 'acknowledge', label: 'Acknowledge' },
                { id: 'point', label: 'Point' },
                { id: 'twirl', label: 'Twirl' },
                { id: 'shoot', label: 'Gun' },
                { id: 'breakdance', label: 'Breakdance' },
                { id: 'kick', label: 'Kick' },
                { id: 'uprock', label: 'Uprock' },
                { id: 'butterfly', label: 'Butterfly' },
                { id: 'chapa', label: 'Chapa' },
                { id: 'flair', label: 'Flair' },
                { id: 'flykick', label: 'FlyKick' },
                { id: 'jab', label: 'Jab' },
                { id: 'macaco', label: 'Macaco' },
                { id: 'martelo', label: 'Martelo' },
              ].map((anim) => (
                <button
                  key={anim.id}
                  className={`control-btn ${animationName === anim.id ? 'active' : ''}`}
                  onClick={() => setAnimationName(anim.id)}
                >
                  {anim.label}
                </button>
              ))}
            </div>
          </div>
        </div>
      </div>
    </>
  )
}

export default App
