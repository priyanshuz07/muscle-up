import {
  BoxGeometry, Color, CylinderGeometry, DirectionalLight, Group, HemisphereLight, InstancedMesh,
  LatheGeometry, Mesh, MeshBasicMaterial, MeshLambertMaterial, Object3D, PlaneGeometry, Vector2,
} from 'three'
import { categories, products, productById } from '../data/products'
import { fixtures, racks } from './layout'
import {
  branding, floorTexture, lime, poster, productTexture, rackBacking,
  rackTitle, shelfTexture, signTexture, texture,
} from './textures'

const dark = '#141619', metal = '#3f4347', light = '#f8fff4', halfTurn = Math.PI
const quarter = halfTurn / 2
const sizes = {
  tub: [.145,.414], jar: [.127,.296], bottle: [.103,.34],
  shaker: [.093,.4], gloves: [.282,.38,.075], bar: [.308,.125,.09], pack: [.32,.235,.15],
}

// One profile per container type. A single mesh includes the label, shoulders and lid.
function container(type) {
  const profile = type === 'shaker'
    ? [[0,0],[.74,0],[.82,.03],[.96,.8],[1,.805],[1,.88],[.86,.93],[.65,.96],[.64,1],[0,1]]
    : [[0,0],[.89,0],[1,.035],[1,.74],[.96,.79],[.74,.84],[.74,.86],[.8,.86],[.8,.98],[.76,1],[0,1]]
  const geo = new LatheGeometry(profile.map(([r,y]) => new Vector2(r,y)),16,-Math.PI)
  for (let i=0; i<geo.attributes.uv.count; i++) geo.attributes.uv.setY(i,profile[i%profile.length][1])
  return geo
}

export function createShowroom(images) {
  const room = new Group()
  const cube = new BoxGeometry(), panel = new PlaneGeometry()
  const wheel = new CylinderGeometry(1,1,1,12)
  const lit = new MeshLambertMaterial(), unlit = new MeshBasicMaterial()
  const batches = new Map()
  const transform = new Object3D()
  const contacts = []

  function material(map, shaded = false) {
    return shaded
      ? new MeshLambertMaterial({ map, emissiveMap: map, emissive: '#898989' })
      : new MeshBasicMaterial({ map })
  }

  const geometries = {}
  const productBatches = new Map()
  for (const product of products) {
    const type = product.type
    const round = sizes[type].length === 2
    geometries[type] ??= round ? container(type) : cube
    const batch = {
      geometry: geometries[type],
      material: material(productTexture(product, images), round),
      entries: [], id: product.id,
    }
    batches.set(product.id, batch)
    productBatches.set(product.id, batch)
  }

  // The helpers take local shelf coordinates, then batch repeated objects in world space.
  function local(x0=0, z0=0, yaw=0) {
    const cos = Math.cos(yaw), sin = Math.sin(yaw)
    const position = (x,y,z) => [x0 + x*cos + z*sin, y, z0 + z*cos - x*sin]
    function draw(geo, mat, x,y,z, w,h,d, ry=0, rx=0, hit=null) {
      const object = new Mesh(geo,mat)
      object.position.set(...position(x,y,z))
      object.scale.set(w,h,d)
      object.rotation.set(rx, yaw+ry, 0, 'YXZ')
      object.userData.hit = hit
      room.add(object)
      return object
    }
    function box(x,y,z,w,h,d,color,bright=false,hit=null) {
      const mat = bright ? unlit : lit
      if (!batches.has(mat)) batches.set(mat, { geometry:cube, material:mat, entries:[] })
      batches.get(mat).entries.push({ at: position(x,y,z), scale: [w,h,d], yaw, color, hit })
    }
    function sign(map,x,y,z,w,h,hit,ry=0,rx=0) {
      if (!batches.has(map)) batches.set(map, { geometry:panel, material:material(map), entries:[] })
      batches.get(map).entries.push({ at:position(x,y,z), scale:[w,h,1], yaw:yaw+ry, pitch:rx, hit })
    }
    function item(id,x,y,z,scale=1,angle=0,grounded=true) {
      const [width,height,depth] = sizes[productById[id].type]
      const at = position(x,y+(depth ? height*scale/2 : 0),z)
      if (grounded) {
        contacts.push({
          at: position(x,y+.002,z),
          scale: [scale*width*(depth?1.55:3), scale*(depth || width)*3, 1], yaw,
        })
      }
      productBatches.get(id).entries.push({
        at, scale: [width*scale,height*scale,(depth || width)*scale], yaw: yaw+angle,
      })
    }
    return { draw, box, sign, item }
  }

  const { sign, box, item } = local()
  room.add(new HemisphereLight('#f9fbff','#9b9fa6',2.05))
  const sun = new DirectionalLight('#fffefa',1.85)
  sun.position.set(4,8,6)
  room.add(sun)
  const fill = new DirectionalLight('#e0eeff',1.2)
  fill.position.set(-6,4,-5)
  room.add(fill)

  const brand = branding(images)
  const fuelPoster = poster(images,'FUEL','UP.')
  const badge = texture(512,96,(ctx,w,h) => {
    ctx.fillStyle = '#121416'
    ctx.fillRect(0,0,w,h)
    ctx.drawImage(images.logo,44,15,424,66)
  })

  // Architecture, ceiling baffles and recessed lighting.
  sign(floorTexture(),0,0,.125,9,9.25,null,0,-quarter)
  box(0,4.05,.125,9.1,.1,9.4,'#0b0d10')
  for (const side of [-1,1]) {
    box(4.55*side,2,.125,.1,4,9.3,'#323538')
    box(0,2,.125+side*4.675,9,4,.1,'#24272a')
    box(4.45*side,.08,.125,.1,.16,9.25,dark)
    box(4.44*side,3.64,.125,.13,.08,9.25,metal)
    box(4.37*side,3.65,.125,.025,.032,9.25,lime,true)
    box(0,.08,.125+side*4.574,9,.16,.1,dark)
    for (let j=0;j<4;j++) {
      const x = (j%2 ? 3.52 : 1.7)*side, z = j>1 ? 2.31 : -2.16
      box(x,3.84,z,.17,.11,4.27,metal)
      box(x,3.778,z,.105,.024,4.21,j%2 ? lime : light,true)
    }
    for (let i=0;i<19;i++) box(4.473*side,3.21,i*.5-4.35,.07,1.23,.048,dark)
    for (let i=0;i<3;i++) box(side*(1.5+.07*i),.004,0,.025,.006,2.1, i ? metal : lime,true)
  }
  for (let i=0; i<32; i++) box(0,3.955,-4.42+i*.29,9,.092,.057,'#282b2e')
  for (let i=0; i<4; i++) box(0,3.899,-4.4+i*3.02,9,.095,.11,dark)
  box(0,3.29,-4.38,8.94,1.22,.24,'#101213')
  sign(brand,0,3.29,-4.25,4.75,1.18)
  for (const side of [-1,1]) {
    for (let j=0;j<17;j++) box(side*(2.46+j*.12),3.29,-4.247,.062,1.17,.062,metal)
    box(side*3.46,3.28,-4.204,1.52,.024,.025,lime,true)
    box(side*3.46,3.38,-4.204,1.52,.012,.025,light,true)
  }

  // Racks share a ribbed back, shelf rails and geometry for every repeated product.
  const backing = rackBacking()
  const rails = new Map()
  for (const rack of racks) {
    const {id, width:w} = rack
    const shelf = local(rack.x,rack.z,rack.angle)
    const groups = categories.filter(c => (c.rack || c.id) === id)
    const options = products.filter(p => groups.some(c => c.id === p.category))
    shelf.box(0,1.36,-.26,w,2.72,.11,dark)
    shelf.box(0,.115,0,w,.23,.66,dark)
    shelf.box(0,.05,.331,w,.027,.01,lime,true)
    for (const side of [-1,1]) {
      shelf.box(side*(w/2-.034),1.37,0,.068,2.74,.65,'#303335')
      shelf.box(side*(w/2-.036),1.37,.327,.045,2.71,.017,metal)
    }
    shelf.box(0,2.51,0,w,.42,.66,dark)
    shelf.sign(rackTitle(rack),0,2.51,.335,w-.1,.39,'section:'+id)
    shelf.box(0,2.716,.329,w-.09,.018,.03,lime,true)
    for (let row=0; row<4; row++) {
      const y = .27+row*.515
      const ids = []
      for (let col=0; col<rack.count; col++) {
        const index = (Math.floor(col/2) + (3-row)) % options.length
        const product = options[index]
        const x = (col-(rack.count-1)/2)*(w-.17)/rack.count
        const scale = id === 'mass' ? 1.06 : id === 'bars' ? 1.08 : 1
        shelf.item(product.id,x,y,.092,scale)
        if (product.type === 'bar') shelf.item(product.id,x,y+.138,.092,scale,0,false)
        ids.push(product.id)
      }
      const key = ids.join()
      if (!rails.has(key)) rails.set(key, shelfTexture(ids))
      // Product labels and spaces between small jars are generous touch targets.
      shelf.sign(backing,0,y+.226,-.201,w-.125,.483,ids)
      shelf.box(0,y-.044,.03,w-.12,.088,.62,metal,false,ids)
      shelf.box(0,y+.46,.263,w-.14,.021,.085,light,true)
      shelf.sign(rails.get(key),0,y-.044,.342,w-.14,.085,ids)
    }
  }

  // Stepped central island, with a walking lane on either side.
  const display = fixtures.display
  box(0,.245,0,display.width,.49,display.depth,'#1c1f22')
  box(0,.48,0,2.27,.073,1.47,metal)
  box(0,.43,0,2.25,.027,1.46,lime,true)
  box(0,.076,0,2.23,.03,1.45,lime,true)
  box(0,.693,0,1.84,.37,.67,dark)
  box(0,.875,0,1.9,.06,.7,metal)
  box(0,.831,0,1.865,.02,.684,light,true)
  for (const side of [-1,1]) {
    const face = side === 1 ? 0 : halfTurn
    sign(badge,0,.252,.726*side,1.51,.295,null,face)
    box(0,.746,.34*side,1.81,.015,.018,metal)
    for (let i=0;i<5;i++) {
      box(side*(.798+i*.062),.254,0,.032,.31,1.455,metal)
    }
    for (let i=0; i<6; i++) {
      const choices = side===1 ? ['creatine','pre-workout','creatine'] : ['bcaa','eaa','bcaa']
      item(choices[Math.floor(i/2)],(i-2.5)*.34,.517,.525*side,1,face)
    }
  }
  for (let i=0;i<5;i++) {
    item(['mass-gainer','whey-isolate','premium-whey','whey-isolate','mass-gainer'][i],
      (i-2)*.372,.906,0,i===2?1.24:1.1)
  }

  // Point of sale and overhead wayfinding.
  const c = fixtures.counter
  const desk = local(c.x,c.z,-quarter)
  const counter = (...args) => desk.box(...args,'checkout')
  counter(0,.5,0,c.depth,1,c.width,'#202326',false)
  counter(0,1,0,2.33,.106,1.01,metal,false)
  for (const y of [.09,.91]) counter(0,y,0,2.27,.03,.95,lime,true)
  for (let i=0;i<28;i++) counter(-1.08+i*.08,.5,.485,.046,.737,.04,'#323538',false)
  desk.sign(badge,0,.5,.51,1.78,.345,'checkout')
  for (const x of [-.67,.67]) counter(x,3.5,0,.021,.9,.021,metal,false)
  counter(0,2.956,0,1.94,.398,.14,dark,false)
  const billing = signTexture('Checkout',lime)
  desk.sign(billing,0,2.956,.072,1.9,.33,'checkout')
  const end = local(c.x,c.z)
  end.box(0,2.956,1.114,.98,.38,.095,dark,false,'checkout')
  end.sign(billing,0,2.956,1.165,.969,.30,'checkout')
  for (const x of [-.35,.35]) end.box(x,3.5,1.114,.02,.9,.02,metal)
  counter(.13,1.2,-.05,.08,.31,.08,metal,false)
  counter(.13,1.085,0,.4,.064,.25,dark,false)
  counter(.13,1.42,0,.74,.46,.075,'#0a0b0d',false)
  desk.sign(texture(256,144, (ctx,w,h) => {
    ctx.fillStyle = '#22272a'
    ctx.fillRect(0,0,w,h)
    ctx.drawImage(images.logo,40,20,176,27)
    ctx.fillStyle = lime
    ctx.fillRect(20,74,216,49)
    ctx.fillStyle = '#141616'
    ctx.font = 'bold 20px Inter'
    ctx.textAlign = 'center'
    ctx.fillText('Tap to checkout',128,105)
  }),.13,1.42,.039,.681,.392,'checkout')
  counter(.72,1.126,.12,.25,.14,.39,'#101011',false)
  counter(.72,1.199,.1,.19,.01,.16,'#bbd9d7',true)
  desk.sign(fuelPoster,1.825,1.91,-1.285,1.52,3.04)

  // A stationary basket with a few representative items from the live cart.
  const t = fixtures.trolley
  const cart = local(t.x,t.z)
  const rubber = new MeshLambertMaterial({color:'#202123'})
  const wire = (x,y,z,w,h,d,color='#858b90') => cart.box(x,y,z,w,h,d,color,false,'cart')
  wire(0,.433,0,.706,.04,.942,metal)
  wire(0,.98,.539,.804,.072,.075,lime)
  for (const side of [-1,1]) {
    for (let j=0; j<6; j++) {
      wire(side*.348,.462+j*.09,0,.02,.019,.94)
      wire(0,.462+j*.09,side*.466,.7,.019,.02)
    }
    for (let j=0;j<8;j++) {
      wire(side*.348,.681,-.466+j*.133,.018,.47,.018)
      wire(-.35+j*.1,.681,side*.466,.015,.47,.015)
    }
    wire(side*.348,.921,0,.045,.04,.965,metal)
    wire(side*.295,.229,0,.045,.05,.925,metal)
    wire(side*.295,.594,.456,.04,.78,.039,metal)
    for (const z of [-.36,.36]) {
      wire(side*.295,.28,z,.035,.33,.045,metal)
      contacts.push({ at:[t.x+side*.295,.003,t.z+z],scale:[.29,.42,1],yaw:0 })
      const castor = cart.draw(wheel,rubber,side*.295,.094,z,.09,.053,.09,0,0,'cart')
      castor.rotation.z = quarter
    }
  }

  // Frosted entrance doors with an exit sign and a logo floor mat.
  const doors = local(0,4.73,halfTurn)
  doors.box(0,1.6,0,3.88,3.2,.14,dark,false,'exit')
  for(const side of [-1,1]) {
    doors.box(side*.927,1.485,.092,1.79,2.902,.051,'#425059',false,'exit')
    doors.box(side*.927,1.69,.125,1.79,.27,.026,metal,false,'exit')
    doors.box(side*.16,1.32,.17,.047,.65,.067,'#a8acb1',false,'exit')
    doors.box(side*2.1,1.65,.017,.035,3.3,.025,lime,true)
    doors.sign(fuelPoster,side*3.18,1.89,.02,1.52,3.04)
  }
  doors.sign(signTexture('Exit store',lime),0,3.39,0,2,.37,'exit')
  doors.sign(badge,0,.009,1.18,2.55,.58,'exit',0,-quarter)
  doors.box(0,.004,1.18,2.75,.005,1,dark)

  function place(mesh,index,entry) {
    transform.position.set(...entry.at)
    transform.scale.set(...entry.scale)
    transform.rotation.set(entry.pitch || 0,entry.yaw,0,'YXZ')
    transform.updateMatrix()
    mesh.setMatrixAt(index,transform.matrix)
  }

  // One draw call for all fixed contact shadows. No shadow maps or extra lights.
  contacts.push({at:[t.x,.002,t.z],scale:[1.34,1.79,1],yaw:0})
  contacts.push({at:[0,.002,0],scale:[3.67,2.61,1],yaw:0})
  contacts.push({at:[c.x,.002,c.z],scale:[1.99,3.71,1],yaw:0})
  const shadow = texture(64,64,ctx => {
    const gradient = ctx.createRadialGradient(32,32,0,32,32,32)
    gradient.addColorStop(0,'#000')
    gradient.addColorStop(.51,'#000a')
    gradient.addColorStop(1,'#0000')
    ctx.fillStyle = gradient
    ctx.fillRect(0,0,64,64)
  })
  const shadows = new InstancedMesh(panel,new MeshBasicMaterial({
    map:shadow, transparent:true, depthWrite:false,
  }),contacts.length)
  shadows.raycast = () => {}
  contacts.forEach((entry,i) => place(shadows,i,{...entry,pitch:-quarter}))
  room.add(shadows)
  for (const batch of batches.values()) {
    const {geometry,material,entries,id} = batch
    const mesh = new InstancedMesh(geometry,material,entries.length + (id ? 6 : 0))
    if (id) mesh.userData.hit = id
    else mesh.userData.targets = entries.map(entry => entry.hit)
    mesh.count = entries.length
    entries.forEach((entry,i) => {
      place(mesh,i,entry)
      if (entry.color) mesh.setColorAt(i,new Color(entry.color))
    })
    batch.mesh = mesh
    room.add(mesh)
  }

  function fillCart(ids) {
    for (const batch of productBatches.values()) batch.mesh.count = batch.entries.length
    ids.slice(0,6).forEach((id,i) => {
      const mesh = productBatches.get(id).mesh
      const [w,h,d] = sizes[productById[id].type]
      const scale = .86
      place(mesh,mesh.count++, {
        at: [t.x + (i%2-.5)*.288,.455 + (d ? h*scale/2 : 0),t.z + (.3-Math.floor(i/2)*.294)],
        scale: [w*scale,h*scale,(d || w)*scale], yaw: 0,
      })
      mesh.instanceMatrix.needsUpdate = true
      mesh.boundingSphere = null
    })
  }

  function dispose() {
    const materials = new Set([lit,unlit])
    const shapes = new Set()
    room.traverse(object => {
      if (object.isInstancedMesh) object.dispose()
      if (object.isMesh) {
        materials.add(object.material)
        shapes.add(object.geometry)
      }
    })
    for (const mat of materials) {
      mat.map?.dispose()
      mat.dispose()
    }
    for (const geo of shapes) geo.dispose()
  }
  return { room, fillCart, dispose }
}
