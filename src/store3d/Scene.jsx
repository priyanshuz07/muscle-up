import { memo, useEffect, useRef } from 'react'
import { createRoot, useFrame, useThree } from '@react-three/fiber'
import { PerspectiveCamera, WebGLRenderer } from 'three'
import { createShowroom } from './showroom'
import { movement } from './movement'
import { prepareArt } from './textures'

function World({ model, control, ready }) {
  const { gl, camera, invalidate } = useThree()
  const input = useRef()
  useEffect(() => {
    input.current = movement(camera, model.room, gl.domElement, control, invalidate)
    control.redrawCart = () => {
      model.fillCart(control.items)
      invalidate()
    }
    control.redrawCart()
    ready(true)
    return () => {
      input.current.dispose()
      input.current = null
    }
  }, [camera, gl, model, control, invalidate, ready])
  useFrame((_,delta) => input.current?.frame(delta))
  return <primitive object={model.room} dispose={null} />
}

// Own the WebGL context so creation errors and loss can both switch to the catalog.
export default memo(function Scene({ control, ready, onFail }) {
  const canvas = useRef(null)
  useEffect(() => {
    const element = canvas.current
    let root, renderer, model, observer, cancelled = false
    const fail = () => { if (!cancelled) onFail() }
    element.addEventListener('webglcontextlost',fail)
    async function start() {
      const options = { alpha:false, antialias: control.quality !== 'low', powerPreference:'low-power' }
      const context = element.getContext('webgl2',options)
      if (!context) return fail()
      const images = await prepareArt()
      if (cancelled) return
      renderer = new WebGLRenderer({ canvas: element, context, ...options })
      model = createShowroom(images)
      const camera = new PerspectiveCamera(56,1,.035,28)
      root = createRoot(element)
      const getSize = () => ({
        width: element.parentElement.clientWidth, height: element.parentElement.clientHeight, left:0, top:0,
      })
      const dpr = () => Math.min(Math.max(control.quality === 'high' ? 1.35 : 1, window.devicePixelRatio), {low:window.innerWidth > 900 ? .8 : 1,medium:1.3,high:1.8}[control.quality])
      await root.configure({ gl:renderer, camera, flat:true, frameloop:'demand', size:getSize(), dpr:dpr() })
      if (cancelled) return
      const store = root.render(<World model={model} control={control} ready={ready} />)
      control.resize = () => {
        const {width,height} = getSize()
        if (!width || !height) return
        camera.fov = Math.min(82,Math.max(55,56 * Math.pow(1.5*height/width,.34)))
        camera.aspect = width/height
        camera.updateProjectionMatrix()
        const state = store.getState()
        state.setDpr(dpr())
        state.setSize(width,height)
        state.invalidate()
      }
      observer = new ResizeObserver(control.resize)
      observer.observe(element.parentElement)
      control.resize()
    }
    start().catch(fail)
    return () => {
      cancelled = true
      element.removeEventListener('webglcontextlost',fail)
      observer?.disconnect()
      root?.unmount()
      model?.dispose()
      renderer?.dispose()
    }
  }, [control,ready,onFail])

  return <canvas className="store-canvas" ref={canvas} aria-label="Virtual supplement showroom. Drag to look around and select products." />
})
