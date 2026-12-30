// The original canvas artwork, scoped to a React effect with complete cleanup.
export function initializeMotion() {
  const events = new AbortController()
  const disposers = []
  let disposed = false
  function listen(target, name, listener, options = {}) {
    target.addEventListener(name, listener, {...options, signal: events.signal})
  }
  function cleanup() {
    disposed = true
    events.abort()
    cancelAnimationFrame(frame)
    disposers.forEach(dispose => dispose())
  }
  const media = matchMedia('(prefers-reduced-motion: reduce)')
  const root = document.documentElement
  const toggles = document.querySelectorAll('.motion-toggle')
  const scenes = []
  let enabled, frame = 0, last = 0, elapsed = 0

  function updateMotion(value) {
    enabled = value
    root.classList.toggle('still', !enabled)
    root.classList.toggle('motion-on', enabled)
    toggles.forEach(button => {
      const label = enabled ? 'Pause animations' : 'Play animations'
      button.hidden = false
      button.title = label
      button.setAttribute('aria-label',label)
      button.querySelector('span').textContent = label
    })
    schedule()
  }
  // A normal Play click must not override a later change to Reduce Motion.
  let choice
  function remember(value) {
    choice = value
    try { localStorage.setItem('bloemed-motion', value) } catch {}
  }
  function preference() {
    try { choice = localStorage.getItem('bloemed-motion') } catch {}
    updateMotion(media.matches ? choice === 'allow-reduced' : choice !== 'off')
  }
  toggles.forEach(button => listen(button,'click', () => {
    remember(enabled ? 'off' : media.matches ? 'allow-reduced' : 'on')
    updateMotion(!enabled)
  }))
  function systemChanged() {
    if (choice === 'allow-reduced') remember('on')
    preference()
  }
  if (media.addEventListener) listen(media, 'change', systemChanged)
  else {
    media.addListener(systemChanged)
    disposers.push(() => media.removeListener(systemChanged))
  }
  listen(window,'storage',event=>{
    if (event.key === 'bloemed-motion') preference()
  })
  preference()

  // Mark an element only as it enters the viewport, keeping unobserved content readable.
  if ('IntersectionObserver' in window) {
    const reveal = new IntersectionObserver(entries => {
      for (const entry of entries) {
        if (!entry.isIntersecting || entry.intersectionRatio < .06) continue
        // CSS gates motion so items first seen while paused can animate on resume.
        entry.target.classList.add('arrive')
        reveal.unobserve(entry.target)
      }
    }, {threshold:0.06})
    disposers.push(() => reveal.disconnect())
    document.querySelectorAll('.area,.split>div:not(.helix),.portrait,.twins>a,.points article,.therapies h2,.intro,.panel,.band h2').forEach(item=>reveal.observe(item))
  }

  document.querySelectorAll('.area').forEach(card=>{
    listen(card,'pointermove',event=>{
      if(!enabled || event.pointerType!=='mouse') return
      const rect=card.getBoundingClientRect()
      card.style.setProperty('--mx',(event.clientX-rect.left)+'px')
      card.style.setProperty('--my',(event.clientY-rect.top)+'px')
    })
    listen(card,'pointerleave',()=>{
      card.style.removeProperty('--mx')
      card.style.removeProperty('--my')
    })
  })

  const {sin,cos,PI} = Math
  const tau = PI*2
  // Cache the shaded material at high resolution. Depth and perspective are applied on each draw.
  function material(colors) {
    const stamp = document.createElement('canvas')
    stamp.width = stamp.height = 128
    const c = stamp.getContext('2d')
    const shade = c.createRadialGradient(43,30,2,64,64,64)
    colors.forEach(([at,tint])=>shade.addColorStop(at,tint))
    c.fillStyle = shade
    c.beginPath()
    c.arc(64,64,63,0,tau)
    c.fill()
    c.fillStyle = '#ffffff9e'
    c.beginPath()
    c.ellipse(44,26,19,7,-.47,0,tau)
    c.fill()
    return stamp
  }
  if (!document.querySelector('.orbit')) return cleanup
  const ruby = material([[0,'#fff'],[.17,'#ff697b'],[.46,'#f71738'],[.77,'#ac0020'],[.92,'#d60326'],[1,'#ffadb0']])
  const pearl = material([[0,'white'],[.33,'#f2f8ff'],[.73,'#9cacc1'],[.87,'#cbdcee'],[1,'white']])
  const glass = material([[0,'#fff'],[.25,'#e4f3ff77'],[.59,'#aec5de26'],[.78,'#69819f55'],[.89,'#ffffffea'],[.94,'#647f98d9'],[1,'#ffffff']])

  function sphere(c,point) {
    const {x,y,r,texture} = point
    c.drawImage(texture,x-r,y-r,2*r,2*r)
  }
  function link(c,a,b,color,weight) {
    c.lineWidth = weight
    c.strokeStyle = color
    c.beginPath()
    c.moveTo(a.x,a.y)
    c.lineTo(b.x,b.y)
    c.stroke()
  }
  function cluster(c,x,y,unit,time,tilt) {
    const nodes = [{x,y,z:0,r:unit*1.17,texture:ruby}]
    for (let j=0;j<4;j++) {
      const yaw = j*PI/2 + time
      const vx = 2.7*cos(yaw), vz = 2.7*sin(yaw)
      const vy = j%2 ? -1.65 : 1.65
      const y1 = vy*cos(tilt)-vz*sin(tilt)
      const z = vy*sin(tilt)+vz*cos(tilt)
      const scale = unit*13/(13-z)
      nodes.push({x:x+scale*(vx*.88-y1*.475), y:y+scale*(vx*.475+y1*.88),
        z, r:scale*(j===0?.85:.73), texture:j===0 ? ruby : pearl})
    }
    for (const node of nodes.slice(1)) {
      link(c,nodes[0],node,'#8492a8',unit*.32)
      link(c,nodes[0],node,'#f9ffff',unit*.15)
    }
    nodes.sort((a,b)=>a.z-b.z).forEach(node=>sphere(c,node))
  }

  // Two tilted particle orbits leave the central product and all text clear.
  function orbit({c,w,h,x,y},t) {
    const size = Math.min(w,h)
    c.save()
    c.translate(w*.48,h*.49)
    c.scale(size,size)
    const tilt = -.66 + y*.15
    c.rotate(tilt)
    const phase = t*.34 + x*.51
    for (let ring=0;ring<2;ring++) {
      const major = .54-ring*.045, minor = .265+ring*.059
      const rot = ring ? .10 : -.13
      c.save()
      c.rotate(rot)
      c.lineWidth = .0015
      c.strokeStyle = ring ? '#ffffff94' : '#ffffffcc'
      c.beginPath()
      c.ellipse(0,0,major,minor,0,0,tau)
      c.stroke()
      for (let i=0;i<6;i++) {
        const angle = phase*(ring?-.76:1)+i*tau/6+ring*.44
        const px = major*cos(angle), py = minor*sin(angle)
        const r = .008+.005*(1+sin(angle))
        const texture = i%3===0 ? ruby : glass
        c.save()
        c.translate(px,py)
        c.rotate(-rot-tilt)
        sphere(c,{x:0,y:0,r,texture})
        c.restore()
      }
      c.restore()
    }
    c.restore()
    cluster(c,w*(.38+.035*sin(t*.52)+x*.037),h*(.175+.027*cos(t*.75)+y*.03),size*.014,t*.62+x,.46+y)
    cluster(c,w*(.73+.04*cos(t*.6)+x*.06),h*(.76+.035*sin(t*.65)+y*.04),size*.018,-t*.55-x,.62-y)
  }

  // Perspective projection of a double helix. Sort both bonds and atoms back to front.
  function helix({c,w,h,x,y},t) {
    const scale = Math.min(w,h*1.55)
    for(let j=0;j<72;j++) {
      const dx = (.5+.48*sin(j*17.3+t*.07))*w
      const dy = (.5+.47*cos(j*11.1+t*.10))*h
      c.fillStyle = j%4===0 ? '#ff4e7573' : '#b2dcff80'
      c.beginPath()
      c.arc(dx,dy,.4+j%4*.38,0,tau)
      c.fill()
    }
    const objects = [], prev = []
    for(let i=-36;i<=36;i++) {
      const u = i/54, angle = u*11.5 + t*.95 + x*1.35
      let first
      for(let j=0;j<2;j++) {
        const theta = angle+PI*j
        const radius = .142+.01*cos(.66*t+u*6)
        const z = radius*sin(theta)
        const projection = 1/(1-z)
        const offset = radius*cos(theta)
        const slope = -.47 + y*.17
        const pt = {
          x:w*.5+scale*(u*cos(slope)-offset*sin(slope))*projection,
          y:h*.5+scale*(u*sin(slope)+offset*cos(slope)+.032*sin(6*u+t*.36))*projection,
          z, r:scale*.015*projection, texture:j ? ruby : pearl
        }
        if(prev[j]) objects.push({a:prev[j],b:pt,z:(prev[j].z+z)/2-.02,strong:true})
        if(j && !(i%2)) objects.push({a:first,b:pt,z:-.04})
        objects.push(pt)
        first=prev[j]=pt
      }
    }
    for (const obj of objects.sort((a,b)=>a.z-b.z)) {
      c.globalAlpha = Math.min(1,.83+obj.z*2)
      if (obj.texture) sphere(c,obj)
      else link(c,obj.a,obj.b,obj.strong?'#eeeeffb0':'#b7ddff82',scale*(obj.strong?.009:.0035))
    }
    c.globalAlpha=1
  }

  function schedule() {
    if (!disposed && !frame && !document.hidden && scenes.some(s=>s.visible)) frame=requestAnimationFrame(draw)
  }
  function draw(now) {
    frame=0
    const delta=Math.min(.05,(now-last)/1000)
    last=now
    if (enabled) elapsed+=delta
    for (const scene of scenes) {
      if (!scene.visible) continue
      const mix=enabled ? 1-Math.exp(-5*delta) : 0
      scene.x+=(scene.tx-scene.x)*mix
      scene.y+=(scene.ty-scene.y)*mix
      scene.c.clearRect(0,0,scene.w,scene.h)
      scene.render(scene,elapsed)
    }
    if(enabled) schedule()
  }
  function attach(selector,render) {
    const canvas=document.querySelector(selector)
    const c=canvas?.getContext('2d')
    if(!c) return
    const scene={c,render,x:0,y:0,tx:0,ty:0,visible:false,w:0,h:0}
    scenes.push(scene)
    const resize=()=>{
      const {clientWidth:w,clientHeight:h}=canvas
      const ratio=Math.min(2,devicePixelRatio||1)
      if(!w || !h) return
      scene.w=w
      scene.h=h
      canvas.width=Math.round(w*ratio)
      canvas.height=Math.round(h*ratio)
      c.setTransform(ratio,0,0,ratio,0,0)
      schedule()
    }
    resize()
    const sizeObserver = new ResizeObserver(resize)
    sizeObserver.observe(canvas)
    disposers.push(() => sizeObserver.disconnect())
    const visibilityObserver = new IntersectionObserver(([entry])=>{
      scene.visible=entry.isIntersecting
      schedule()
    })
    visibilityObserver.observe(canvas)
    disposers.push(() => visibilityObserver.disconnect())
    function aim(event) {
      if(!enabled) return
      const rect=canvas.getBoundingClientRect()
      if (!rect.width) return
      const position=(n,origin,size)=>Math.max(-1,Math.min(1,(n-origin)*2/size-1))
      scene.tx=position(event.clientX,rect.left,rect.width)
      scene.ty=position(event.clientY,rect.top,rect.height)
    }
    const section=canvas.closest('section')
    listen(section,'pointerdown',aim,{passive:true})
    listen(section,'pointermove',aim,{passive:true})
    listen(section,'pointerleave',()=>{scene.tx=scene.ty=0})
  }
  if (window.ResizeObserver && window.IntersectionObserver) {
    attach('.orbit',orbit)
    attach('.helix canvas',helix)
    // Safari can discard the pending frame while a tab is suspended.
    function restart() {
      cancelAnimationFrame(frame)
      frame = 0
      last = performance.now()
      schedule()
    }
    listen(document,'visibilitychange',restart)
    listen(window,'pageshow',event=>{
      if (event.persisted) {
        preference()
        restart()
      }
    })
  }
  return cleanup
}
