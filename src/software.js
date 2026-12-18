// Canvas fallback for devices with no WebGL2. Uses the same baked 3D mesh,
// camera, depth test and game state. Chunk bounds remove distant small details.
import {T,city,world,grass,paving,asphalt,glass,darkGlass,lit} from './art.js'
import {state} from './surfaces.js'
const clamp=v=>v<0?0:v>255?255:v|0
const pack=(r,g,b)=>(255<<24)|(clamp(b)<<16)|(clamp(g)<<8)|clamp(r)
const srgb=x=>x<.00313?3294.6*x:269.025*x**.41667-14.025
const chunks=new WeakMap(),textures=new WeakMap()
function prepare(g){
 const vs=g.attributes.position.array,colors=g.attributes.color?.array,ids=g.index?.array,n=(ids?ids.length:vs.length/3),bounds=[]
 let rgb
 if(colors){rgb=new Uint8Array(colors.length);for(let j=0;j<rgb.length;j++)rgb[j]=clamp(srgb(colors[j]))}
 for(let start=0;start<n;start+=192){
  let x0=1e6,y0=x0,z0=x0,x1=-x0,y1=x1,z1=x1,end=Math.min(start+192,n)
  for(let j=start;j<end;j++){
   const k=3*(ids?ids[j]:j),x=vs[k],y=vs[k+1],z=vs[k+2]
   x0=Math.min(x0,x);x1=Math.max(x1,x);y0=Math.min(y0,y);y1=Math.max(y1,y);z0=Math.min(z0,z);z1=Math.max(z1,z)
  }
  bounds.push([start,end,(x1+x0)/2,(y1+y0)/2,(z1+z0)/2,Math.hypot(x1-x0,y1-y0,z1-z0)/2])
 }
 const batch={vs,rgb,ids,bounds,norm:g.attributes.normal?.array,uv:g.attributes.uv?.array}
 chunks.set(g,batch);return batch
}
function texture(m){
 if(textures.has(m))return textures.get(m)
 const b=m.map?.image
 if(!b?.width)return null
 try{
  const w=b.width,h=b.height,c=document.createElement('canvas');c.width=w;c.height=h
  const ctx=c.getContext('2d');ctx.drawImage(b,0,0);const tex={w,h,data:ctx.getImageData(0,0,w,h).data}
  textures.set(m,tex);return tex
 }catch{return null}
}
export function software(canvas,quality=false){
 const ctx=canvas.getContext('2d',{alpha:false})
 let width,height,im,pixels,depth,focal,ratio=1
 const view=new T.Matrix4(),object=new T.Matrix4(),frustum=new T.Frustum(),v=new T.Vector3()
 function setSize(w,h){
  const f=quality?1:Math.min(1,Math.sqrt(310000/(w*h)))
  width=canvas.width=Math.round(w*f);height=canvas.height=Math.round(h*f)
  im=ctx.createImageData(width,height);pixels=new Uint32Array(im.data.buffer);depth=new Float32Array(pixels.length)
 }
 // The lightweight renderer caches a directional depth map around the rider.
 const dim=quality?2304:896,side=quality?108:90,depthMap=new Float32Array(dim*dim),scratch=new Uint32Array(dim*dim)
 const sunCam=new T.OrthographicCamera(-side/2,side/2,side/2,-side/2,1,370)
 const anchor=new T.Vector3(1000,0,0),goal=new T.Vector3(),lightView=new T.Matrix4()
 let baking=false,oldDusk=-1
 function shadeSurface(scene,camera){
  if(night||grey)return
  camera.getWorldDirection(goal);goal.y=0;goal.multiplyScalar(quality?18:6).add(camera.position);goal.y=0
  const scale=dim/side
  if(quality||anchor.distanceToSquared(goal)>25*25||dusk!==oldDusk){
   anchor.copy(goal);oldDusk=dusk
   sunCam.position.set(73,dusk?29:71,53).add(anchor);sunCam.lookAt(anchor);sunCam.updateMatrixWorld()
   view.copy(sunCam.matrixWorldInverse)
   frustum.setFromProjectionMatrix(object.multiplyMatrices(sunCam.projectionMatrix,view))
   const save=[pixels,depth,focal,width,height]
   depth=depthMap;depth.fill(0);pixels=scratch;focal=scale;width=height=dim
   baking=true
   ;(quality?scene:city).traverseVisible(drawMesh)
   baking=false
   ;[pixels,depth,focal,width,height]=save
  }
  const m=lightView.multiplyMatrices(sunCam.matrixWorldInverse,camera.matrixWorld).elements
  const bias=(quality?.093:.204)*(dusk?1.7:1),offset=.5*dim
  for(let y=0,k=0;y<height;y++){
   const sy=(height*.5-y)/focal,ax=sy*m[4]-m[8],ay=sy*m[5]-m[9],az=sy*m[6]-m[10]
   for(let x=0;x<width;x++,k++){
    if(!depth[k])continue
    const t=1/depth[k],sx=(x-width*.5)/focal
    const u=offset+scale*(m[12]+t*(ax+m[0]*sx)),v=offset-scale*(m[13]+t*(ay+m[1]*sx))
    if(u<1||v<1||u>dim-2||v>dim-2)continue
    const j=(v|0)*dim+(u|0),h=400+m[14]+t*(az+m[2]*sx)+bias
    const n=quality?((depthMap[j]>h)+(depthMap[j+1]>h)+(depthMap[j+dim]>h)+(depthMap[j+dim+1]>h))/4:+(depthMap[j]>h)
    if(n===0)continue
    const c=pixels[k],reflect=Math.max(0,Math.min(c&255,(c>>8)&255,(c>>16)&255)-195)/60
    const a=(1-.65*reflect)*n*Math.min(1,u/90,v/90,(dim-u)/90,(dim-v)/90)
    pixels[k]=pack((c&255)*(1-.36*a),((c>>8)&255)*(1-.31*a),((c>>16)&255)*(1-.209*a))
   }
  }
 }
 let fogR,fogG,fogB,angle,dusk,night,rain,grey,falloff,rx,ry,rz
 function triangle(a,b,c,R,G,B,tex,alpha,em){
  let ax=a[0],ay=a[1],bx=b[0],by=b[1],cx=c[0],cy=c[1]
  let xmin=Math.max(0,Math.ceil(Math.min(ax,bx,cx))),xmax=Math.min(width-1,Math.max(ax,bx,cx)|0)
  let ymin=Math.max(0,Math.ceil(Math.min(ay,by,cy))),ymax=Math.min(height-1,Math.max(ay,by,cy)|0)
  if(xmax<xmin||ymax<ymin)return
  let det=(by-cy)*(ax-cx)+(cx-bx)*(ay-cy)
  if(Math.abs(det)<.21)return
  const xx=(by-cy)/det,xy=(cx-bx)/det,yx=(cy-ay)/det,yy=(ax-cx)/det
  let t0=xx*(xmin-cx)+xy*(ymin-cy),t1=yx*(xmin-cx)+yy*(ymin-cy)
  const iz=c[2],ia=a[2]-iz,ib=b[2]-iz,uz=c[3]*iz,ua=a[3]*a[2]-uz,ub=b[3]*b[2]-uz,vz=c[4]*iz,va=a[4]*a[2]-vz,vb=b[4]*b[2]-vz
  const color=pack(R,G,B)
  for(let y=ymin;y<=ymax;y++,t0+=xy,t1+=yy){
   let i=t0,j=t1,idx=y*width+xmin
   for(let x=xmin;x<=xmax;x++,idx++,i+=xx,j+=yx){
    if(i<-.000001||j<-.000001||i+j>1.000001)continue
    const z=iz+ia*i+ib*j
    if(z<=depth[idx])continue
    if(!tex){pixels[idx]=color;depth[idx]=z;continue}
    let u=(uz+ua*i+ub*j)/z,v=(vz+va*i+vb*j)/z
    let p=4*(((u-Math.floor(u))*tex.w|0)+((1-v+Math.floor(v))*(tex.h-.001)|0)*tex.w),d=tex.data
    if(d[p+3]<alpha)continue
    depth[idx]=z;pixels[idx]=pack(R*d[p]/255,G*d[p+1]/255,B*d[p+2]/255)
   }
  }
 }
 let temp=Array.from({length:7},()=>new Float64Array(5))
 function project(a){
  if(baking){a[0]=width*.5+focal*a[0];a[1]=height*.5-focal*a[1];a[2]=400-a[2];return}
  let r=1/a[2];a[0]=width*.5+focal*a[0]*r;a[1]=height*.5-focal*a[1]*r;a[2]=r
 }
 function drawMesh(m){
  const mat=m.material,g=m.geometry
  if(!m.isMesh||!g.attributes.position||mat.isShaderMaterial||m.isInstancedMesh||mat.transparent||mat.opacity===0)return
  if(baking&&(!m.castShadow||mat===grass||mat===asphalt||mat===paving))return
  if(!g.boundingSphere)g.computeBoundingSphere()
  if(!frustum.intersectsObject(m))return
  const {vs,rgb,ids,bounds,norm,uv}=chunks.get(g)||prepare(g)
  const me=m.matrixWorld.elements,M=object.multiplyMatrices(view,m.matrixWorld).elements
  const r=srgb(mat.color.r),gr=srgb(mat.color.g),bl=srgb(mat.color.b)
  const tex=texture(mat),alpha=Math.max(2,255*mat.alphaTest)
  let floor=mat===grass?1:mat===asphalt?2:mat===paving?3:0
  const fixed=mat===lit||mat.emissiveMap||mat.emissiveIntensity>1.6
  const scale=m.matrixWorld.getMaxScaleOnAxis()
  for(let k=0;k<bounds.length;k++){
   const h=bounds[k],x=h[2],y=h[3],z=h[4],rad=h[5]*scale
   const d=-(M[2]*x+M[6]*y+M[10]*z+M[14])
   if(baking){
    if(Math.abs(M[0]*x+M[4]*y+M[8]*z+M[12])>side/2+rad||Math.abs(M[1]*x+M[5]*y+M[9]*z+M[13])>side/2+rad)continue
   }else if(d+rad<.08||d-rad>520||Math.abs(M[0]*x+M[4]*y+M[8]*z+M[12])>width*.5/focal*(d+rad)+rad||Math.abs(M[1]*x+M[5]*y+M[9]*z+M[13])>height*.5/focal*(d+rad)+rad)continue
   if(!quality&&!baking&&rad*focal<d*1.6)continue
   for(let j=h[0];j<h[1];j+=3){
    const f0=ids?ids[j]:j,b0=f0*3
    let mask=0,avg=0
    for(let l=0;l<3;l++){
     const p=temp[l],f=ids?ids[j+l]:j+l,b=f*3,X=vs[b],Y=vs[b+1],Z=vs[b+2]
     p[0]=M[0]*X+M[4]*Y+M[8]*Z+M[12];p[1]=M[1]*X+M[5]*Y+M[9]*Z+M[13];p[2]=-(M[2]*X+M[6]*Y+M[10]*Z+M[14])
     if(p[2]<.08)mask++
     avg+=p[2]
     p[3]=floor?X*(floor===1?.19:.224):(uv?uv[2*f]:0);p[4]=floor?Z*(floor===1?.19:.224):(uv?uv[2*f+1]:0)
    }
    if(mask===3)continue
    let a=temp[0],b=temp[1],c=temp[2]
    if(!mask){
     project(a);project(b);project(c)
     if((a[0]<0&&b[0]<0&&c[0]<0)||(a[0]>width&&b[0]>width&&c[0]>width)||(a[1]<0&&b[1]<0&&c[1]<0)||(a[1]>height&&b[1]>height&&c[1]>height))continue
     const area=(b[0]-a[0])*(c[1]-a[1])-(c[0]-a[0])*(b[1]-a[1])
     if(Math.abs(area)<.21||(area<0&&mat.side===T.FrontSide&&m.matrixWorld.determinant()<0))continue
    }
    if(baking){if(!mask)triangle(a,b,c,0,0,0,mat.alphaTest>0?tex:null,alpha);continue}
    const nx=norm?.[b0]||0,ny=norm?.[b0+1]||0,nz=norm?.[b0+2]||0
    let light=.667+.125*ny+.317*Math.max(0,-.636*nx+.558*ny+.529*nz)
    let R=rgb?rgb[b0]:r,G=rgb?rgb[b0+1]:gr,B=rgb?rgb[b0+2]:bl
    if(mat===glass||mat===darkGlass){
     R=35+ny*13;G=mat===glass?107:68;B=mat===glass?104:76
     if(night&&mat===glass){R=246;G=187;B=77;light=1.5}
    }
    if(floor===1){R=196;G=219;B=174;light=.94}
    if(floor===2){R=233;G=235;B=241;light=.76}
    if(floor===3)light=.94
    if(floor&&rain)light*=.69
    if(mat.userData.enamel)light=.72+.27*light
    R*=light*rx;G*=light*ry;B*=light*rz
    if(fixed){R=Math.max(r*.9,R);G=Math.max(gr*.88,G);B=Math.max(bl*.859,B)}
    const fade=floor?0:Math.min(.95,Math.max(0,avg*falloff/3-.045))
    R+=fade*(fogR-R);G+=fade*(fogG-G);B+=fade*(fogB-B)
    if(!mask){triangle(a,b,c,R,G,B,tex,alpha);continue}
    let count=3
    for(let u=0;u<3;u++){
     const A=temp[u],B=temp[(u+1)%3]
     if(A[2]>=.08)temp[count++].set(A)
     if((A[2]<.08)!==(B[2]<.08)){
      const t=(.08-A[2])/(B[2]-A[2]),o=temp[count++]
      for(let v=0;v<5;v++)o[v]=A[v]+(B[v]-A[v])*t
     }
    }
    for(let j=3;j<count;j++)project(temp[j])
    triangle(temp[3],temp[4],temp[5],R,G,B,tex,alpha)
    if(count===7)triangle(temp[3],temp[5],temp[6],R,G,B,tex,alpha)
   }
  }
 }
 function render(scene,camera){
  scene.updateMatrixWorld();camera.updateMatrixWorld();view.copy(camera.matrixWorldInverse)
  frustum.setFromProjectionMatrix(object.multiplyMatrices(camera.projectionMatrix,view))
  focal=.5*height*camera.projectionMatrix.elements[5];depth.fill(0)
  night=state.night.value;dusk=state.dusk.value;rain=state.rain.value;grey=state.grey.value
  ;[fogR,fogG,fogB]=night?[53,77,119]:grey?[187,199,203]:dusk?[255,182,134]:[206,229,241]
  ;[rx,ry,rz]=night?[.32,.412,.618]:grey?[.78,.837,.89]:dusk?[1.134,.853,.693]:[1.068,1.041,1]
  falloff=(scene.fog?.density||.00335)*.74
  let top=night?[6,14,34]:grey?[90,109,137]:dusk?[81,90,161]:[41,129,199]
  for(let i=0;i<height;i++){
   const k=Math.min(1,Math.max(0,Math.sin(camera.rotation.x+Math.atan((height*.5-i)/focal))*1.36))
   pixels.fill(pack(fogR+(top[0]-fogR)*k,fogG+(top[1]-fogG)*k,fogB+(top[2]-fogB)*k),i*width,(i+1)*width)
  }
  scene.traverseVisible(drawMesh);shadeSurface(scene,camera);ctx.putImageData(im,0,0)
  if(rain){
   ctx.strokeStyle='rgba(208,234,253,.35)';ctx.lineWidth=.71;ctx.beginPath()
   for(let i=0;i<width*.72;i++){
    let x=(i*137.23)%width,y=(i*91.23+state.t.value*(311+i%118))%height
    ctx.moveTo(x,y);ctx.lineTo(x-1.2,y+8)
   }
   ctx.stroke()
  }
 }
 return {setSize,render,setPixelRatio(){},shadowMap:{},software:true}
}
