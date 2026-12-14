import { CanvasTexture, SRGBColorSpace } from 'three'
import { categoryNames, productById, rupees } from '../data/products'

export const lime = '#bcfa18'

export async function prepareArt() {
  const assets = { logo: '/assets/logo.svg' }
  for (const id of ['gloves', 'protein-bar', 'bar-pack']) assets[id] = productById[id].image
  const images = {}
  const loaded = Object.entries(assets).map(async ([id, url]) => {
    const image = new Image()
    image.src = url
    await image.decode()
    images[id] = image
  })
  await Promise.all([...loaded, document.fonts.load('32px Anton'), document.fonts.load('700 16px Inter')])
  return images
}

export function texture(w, h, paint) {
  const canvas = document.createElement('canvas')
  canvas.width = w
  canvas.height = h
  paint(canvas.getContext('2d'), w, h)
  const map = new CanvasTexture(canvas)
  map.colorSpace = SRGBColorSpace
  map.anisotropy = 2
  return map
}

function rect(ctx, color, x, y, w, h) {
  ctx.fillStyle = color
  ctx.fillRect(x, y, w, h)
}

function fade(ctx, w, h, colors, horizontal = false) {
  const fill = ctx.createLinearGradient(0, 0, horizontal ? w : 0, horizontal ? 0 : h)
  colors.forEach((color, i) => fill.addColorStop(i / (colors.length - 1), color))
  rect(ctx, fill, 0, 0, w, h)
}

function text(ctx, value, x, y, size, width, color = 'white', font = 'Anton') {
  ctx.font = size + 'px ' + font
  ctx.fillStyle = color
  ctx.textAlign = 'center'
  ctx.textBaseline = 'middle'
  ctx.fillText(value, x, y, width)
}

function slash(ctx, x, y, w, h, color = lime) {
  ctx.save()
  ctx.translate(x, y)
  ctx.transform(1, 0, -.4, 1, 0, 0)
  rect(ctx, color, 0, 0, w, h)
  ctx.restore()
}

export function productTexture(product, images) {
  const { id, type, label, color } = product
  if (images[id]) {
    return texture(256, 160, (ctx, w, h) => {
      fade(ctx, w, h, ['#202224', '#101011'])
      if (type === 'gloves') {
        ctx.drawImage(images.logo, 69, 6, 118, 19)
        ctx.drawImage(images[id], 28, 28, 200, 129)
      } else ctx.drawImage(images[id], -6, -8, w + 12, h + 10)
    })
  }
  return texture(512, 256, (ctx, w, h) => {
    rect(ctx, '#191b1e', 0, 0, w, h)
    // The front of the label is centred on the lathe's UV seam offset.
    if (type === 'shaker') {
      ctx.save()
      ctx.translate(255, 136)
      ctx.rotate(-Math.PI/2)
      ctx.drawImage(images.logo, -80, -20, 160, 40)
      ctx.restore()
      for (let i = 0; i < 9; i++) rect(ctx, '#989a9d', 108, 84+i*15, i%2 ? 9 : 19, 1)
      rect(ctx, color, 0, 19, w, 9)
    } else {
      fade(ctx, w, h, ['#090a0c','#242629','#0c0d0e','#212327','#111214','#242628','#0c0d0e','#242629','#090a0c'], true)
      for (const x of [53, 395]) {
        rect(ctx, '#97989a', x, 87, 62, 6)
        for (let i = 0; i < 22; i++) rect(ctx, '#747679', x, 100+i*5, 60-(i%3)*6, 1.5)
      }
      slash(ctx, 383, 59, 10, 173, color)
      slash(ctx, 398, 59, 3, 173, color)
      slash(ctx, 196, 59, 6, 173, color)
      rect(ctx, color, 120, 230, 270, 4)
      ctx.drawImage(images.logo, 205, 82, 102, 16)
      text(ctx, label[2] || 'M U S C L E   U P', 256, 110, 10, 99, '#dedfe0', 'Inter')
      ctx.save()
      ctx.transform(1, 0, -.068, 1, 10, 0)
      text(ctx, label[0], 256, 155, 60, 132)
      text(ctx, label[1], 256, 196, 24, 121, color)
      ctx.restore()
      text(ctx, product.size.toUpperCase(), 256, 218, 11, 75, '#e8e9e9', 'Inter')
    }
    rect(ctx, '#101113', 0, 0, w, 32)
    if (type !== 'shaker') {
      for (let i=0; i<w; i+=4) rect(ctx, '#404144', i, 6, 1, 23)
    } else rect(ctx, color, 0, 12, w, 8)
    rect(ctx, '#050607', 0, 34, w, 5)
    rect(ctx, '#16171a', 0, 243, w, 13)
    fade(ctx, w, h, ['#0002','#fff1','#0000','#0001','#0004'])
  })
}

export function signTexture(value, color = 'white') {
  return texture(512, 80, (ctx, w, h) => {
    fade(ctx,w,h,['#232629','#16181a','#101113'])
    for (let i=0; i<3; i++) slash(ctx, 31+i*11, 20, 7, 40)
    text(ctx, value.toUpperCase(), 271, 42, 44, 400, color)
  })
}

export function shelfTexture(ids) {
  return texture(1024, 32, (ctx,w,h) => {
    fade(ctx, w, h, ['#51555a','#26292c','#1a1d1f'])
    ids.forEach((id,i) => {
      const x = (i+.5)*w/ids.length
      rect(ctx,'#e5e6df',x-29,4,58,23)
      rect(ctx,lime,x-29,4,6,23)
      text(ctx, rupees(productById[id].price), x+3, 16, 17, 44, '#131416','Inter')
    })
  })
}

export function branding(images) {
  return texture(1024, 256, (ctx,w,h) => {
    fade(ctx,w,h,['#0b0c0d','#222426','#141516','#222426','#0b0c0d'],true)
    for (let i=0;i<w;i+=9) rect(ctx, '#04050655', i, 0, 2, h)
    for (const x of [0, 929]) {
      slash(ctx, x+48, 0, 40, 260)
      slash(ctx, x+103, 0, 11, 260)
    }
    ctx.drawImage(images.logo, 168, 44, 688, 107)
    text(ctx, 'F U E L   Y O U R   S T R E N G T H .', 512, 192, 27, 512, 'white','Inter')
  })
}

export function poster(images, title, subtitle) {
  return texture(256,512,(ctx,w,h) => {
    fade(ctx,w,h,['#090a0b','#393c3f','#0b0c0d'])
    for (let i=0; i<5; i++) slash(ctx, 268+i*37, 0, 24, 512, i===0 ? lime : '#0d0f11')
    ctx.drawImage(images.logo, 32, 46, 192, 30)
    text(ctx, title, 128, 199, 87, 216)
    text(ctx, subtitle, 128, 292, 86, 206, lime)
    text(ctx, 'M U S C L E   U P',128,457,14,207,'white','Inter')
  })
}

export function floorTexture() {
  return texture(1024,1024,(ctx,w,h) => {
    // Baked pools of light, fine concrete grain and dark edges around the room.
    const pixels = ctx.createImageData(w,h)
    for (let y=0; y<h; y++) for (let x=0; x<w; x++) {
      const i = (x+y*w)*4
      const edge = Math.min(x,y,w-x,h-y)
      const pool = Math.cos((x-200)*.021) * 7 + Math.cos(y*.025)*4
      const stripe = Math.pow(Math.abs(Math.cos((x-215)*.011)),22)*11
      const value = 65 + pool + stripe - 40*Math.exp(-edge/110) + Math.random()*13
      pixels.data[i] = value
      pixels.data[i+1] = value+2
      pixels.data[i+2] = value+4
      pixels.data[i+3] = 255
    }
    ctx.putImageData(pixels,0,0)
    for (let i=0;i<=w;i+=102.4) {
      rect(ctx,'#0c0e10aa',i,0,1.4,h)
      rect(ctx,'#ffffff19',i+1.4,0,1,h)
      rect(ctx,'#0c0e10aa',0,i,w,1.4)
      rect(ctx,'#ffffff19',0,i+1.4,w,1)
    }
    for (const [x,y] of [[512,500],[871,550],[512,10],[132,45],[865,45],[16,289],[1000,289],[10,710]]) {
      const light = ctx.createRadialGradient(x,y,0,x,y,200)
      light.addColorStop(0,'#0009')
      light.addColorStop(1,'#0000')
      rect(ctx,light,x-200,y-200,400,400)
    }
  })
}

export function rackBacking() {
  return texture(32,128,(ctx,w,h) => {
    fade(ctx,w,h,['#b9bcac','#55595a','#2a2c2f','#191b1c','#090a0b'])
    for(let i=0;i<32;i+=4) rect(ctx,'#0002',i,0,2,h)
  })
}

export const rackTitle = rack => signTexture(categoryNames[rack.id])
