import { MathUtils, Raycaster, Vector2 } from 'three'
import { atCounter, distance, entrance, route, stops, walkable } from './layout'

const keys = ['KeyW','KeyA','KeyS','KeyD','ArrowLeft','ArrowRight','ArrowUp','ArrowDown']
const lerp = MathUtils.lerp

export function movement(camera, room, canvas, control, invalidate) {
  const player = { ...entrance }
  const down = new Set()
  const ray = new Raycaster()
  const pointer = new Vector2()
  const events = new AbortController()
  const listen = (el, event, fn) => el.addEventListener(event, fn, { signal: events.signal })
  let drag, trip, nearCounter = false, lastHover = null
  let vx = 0, vz = 0

  function apply() {
    camera.position.set(player.x,1.54,player.z)
    camera.rotation.set(player.pitch,player.yaw,0,'YXZ')
    camera.updateMatrixWorld()
  }
  apply()

  function pick(e) {
    const rect = canvas.getBoundingClientRect()
    pointer.set(2*(e.clientX-rect.left)/rect.width-1, 1-2*(e.clientY-rect.top)/rect.height)
    ray.setFromCamera(pointer,camera)
    const [first] = ray.intersectObjects(room.children,false)
    if (!first) return null
    const { hit:group, targets } = first.object.userData
    const hit = group || targets?.[first.instanceId]
    if (Array.isArray(hit)) {
      return hit[Math.min(hit.length-1,Math.floor(first.uv.x*hit.length))]
    }
    return hit || null
  }

  function hover(hit) {
    if (hit === lastHover) return
    lastHover = hit
    canvas.style.cursor = hit ? 'pointer' : 'grab'
    control.hover(hit)
  }

  function stop() {
    down.clear()
    vx = vz = 0
    drag = null
    trip = null
    control.stick.x = control.stick.y = 0
    hover(null)
    canvas.style.cursor = 'grab'
  }
  control.stop = stop
  control.wake = invalidate
  control.go = id => {
    stop()
    const target = stops[id]
    const start = { ...player }
    const points = route(start,target)
    if (!points.length) return
    const length = points.reduce((sum,p,i) => sum + distance(i ? points[i-1] : start,p),0)
    const delta = target.yaw - start.yaw
    trip = {
      id, start, target, length, points,
      angle: Math.atan2(Math.sin(delta),Math.cos(delta)),
      began: performance.now(), duration: Math.min(2.08,.6+length*.18),
    }
    control.interact()
    invalidate()
  }

  listen(window,'keydown',e => {
    if (control.paused || !keys.includes(e.code) || e.metaKey || e.altKey || e.ctrlKey) return
    e.preventDefault()
    if (e.repeat) return
    control.interact()
    hover(null)
    down.add(e.code)
    trip = null
    invalidate()
  })
  listen(window,'keyup',e => down.delete(e.code))
  listen(window,'blur',stop)
  listen(document,'visibilitychange',stop)
  listen(canvas,'pointerdown',e => {
    if (control.paused || drag || e.button !== 0) return
    canvas.setPointerCapture(e.pointerId)
    drag = { id:e.pointerId, x:e.clientX, y:e.clientY, yaw:player.yaw, pitch:player.pitch, moved:false }
  })
  listen(canvas,'pointermove',e => {
    if (control.paused) return
    if (!drag) {
      if (e.pointerType === 'mouse' && !trip) hover(pick(e))
      return
    }
    if (drag.id !== e.pointerId) return
    const dx = e.clientX-drag.x, dy = e.clientY-drag.y
    if (!drag.moved && dx*dx + dy*dy < 36) return
    if (!drag.moved) {
      control.interact()
      hover(null)
      drag.moved = true
      trip = null
      canvas.style.cursor = 'grabbing'
    }
    const speed = e.pointerType === 'touch' ? .006 : .004
    player.yaw = drag.yaw + dx*speed
    player.pitch = MathUtils.clamp(drag.pitch + dy*speed,-1.05,.75)
    invalidate()
  })
  listen(canvas,'pointerup',e => {
    if (drag?.id !== e.pointerId) return
    const tapped = !drag.moved && !trip && !control.paused
    drag = null
    canvas.style.cursor = 'grab'
    if (tapped) {
      const hit = pick(e)
      if (hit) {
        control.interact()
        hover(null)
        control.select(hit)
      }
    }
  })
  listen(canvas,'pointercancel',() => { drag = null })
  // Selection runs on pointerup. Suppress the delayed mobile click on the new sheet.
  canvas.addEventListener('touchend',e => { if (e.cancelable) e.preventDefault() }, {passive:false, signal:events.signal})
  listen(canvas,'pointerleave',() => hover(null))
  listen(canvas,'contextmenu',e => e.preventDefault())

  function animateTrip() {
    const { id,start,target,length,angle,points,duration } = trip
    const seconds = (performance.now()-trip.began) / 1000
    const t = Math.min(1,seconds/duration)
    const amount = t*t*(3-2*t)
    let left = length*amount
    let from = start
    for (const to of points) {
      const d = distance(from,to)
      if (left <= d) {
        const progress = d ? left/d : 1
        player.x = lerp(from.x,to.x,progress)
        player.z = lerp(from.z,to.z,progress)
        break
      }
      left -= d
      from = to
    }
    player.yaw = start.yaw + angle*amount
    player.pitch = lerp(start.pitch,target.pitch,amount)
    if (t === 1) {
      Object.assign(player,target)
      trip = null
      nearCounter = id === 'checkout'
      if (nearCounter) control.select('checkout')
    }
    invalidate()
  }

  function frame(delta) {
    if (control.paused || document.hidden) return
    const dt = Math.min(delta,.105)
    const active = (a,b) => Number(down.has(a) || down.has(b))
    const x = control.stick.x + active('KeyD','ArrowRight') - active('KeyA','ArrowLeft')
    const z = control.stick.y + active('KeyS','ArrowDown') - active('KeyW','ArrowUp')
    if (x || z) trip = null
    if (trip) {
      animateTrip()
    } else {
      const speed = 2.45 / Math.max(1,Math.hypot(x,z))
      const cos = Math.cos(player.yaw), sin = Math.sin(player.yaw)
      vx = MathUtils.damp(vx, (x*cos+z*sin)*speed, 14, dt)
      vz = MathUtils.damp(vz, (z*cos-x*sin)*speed, 14, dt)
      if (Math.abs(vx)+Math.abs(vz) > .002) {
        const nextX = player.x+vx*dt, nextZ = player.z+vz*dt
        if (walkable({x:nextX,z:player.z})) player.x = nextX
        if (walkable({x:player.x,z:nextZ})) player.z = nextZ
        invalidate()
        const close = atCounter(player)
        if (close && !nearCounter) control.select('checkout')
        nearCounter = close
      }
    }
    apply()
  }
  return { frame, dispose: () => events.abort() }
}
