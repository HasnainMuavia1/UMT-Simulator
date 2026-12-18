// Local metres. The lawn faces the main arcade, with North Block at the left.
export const places=[
 ['Main Building',0,-49,-7,-5,-0.158,'Cross the paved apron and look up through the striped horseshoe arch. The covered arcade leads to the centre courtyard.'],
 ['UMT Greens',-31,15,-54,43,-0.68,'Follow the cricket strip across the lawn. In the monsoon the field fills and stands between the kerbs, shallow at the bank and deep through the middle.'],
 ['South Block',-53,-66,-52,-38,0,'The older south wing meets the end of the new arcade. Follow the angled road towards Zero Point.'],
 ['Centre Block',0,-94,0,-70,0,'The original centre wing sits behind the new entrance. Walk down the covered gallery to see its shaded seating.'],
 ['North Block',55,-65,49,-46,-0.2,'The north wing meets the admissions side of the campus. Turn towards the library for the walkway to SEN.'],
 ['Library',43,-30,9,-30,-1.57,'The library stands between the north wing and the School of Engineering. The Symposium is on the road side.'],
 ['SEN Building',42,6,8,6,-1.57,'Tall green windows and a split staircase frame the School of Engineering entrance.'],
 ['C Solar Walk',28,28,26.1,54,0,'Follow the solar walkway along UMT Greens. Look for the white UMT letters on the field side and the blue lighting at night.'],
 ['North Gate 1 · Boys Gate',95,-48,104.2,-46.3,1.39,'The second blue metal pedestrian gate is farther down UMT Road from the Girls Gate. It opens towards the north academic blocks.'],
 ['Main Cafeteria',76,-88,73,-79,-0.59,'Look for the blue arrow beside North Block. Turn under the green awning for the dining tables and drinks counter.'],
 ['Main Gate',103,82,117.7,82,1.34,'The white metal gate is for cars. Facing campus from UMT Road, the blue Girls Gate is just to the left. Boys Gate is farther left along the same road. SAI is on your right. Continue along the palms for the solar walkway, masjid and Zero Point.'],
 ['Administration',80,146,77,142,3.06,'Follow the rear lane between SAI and Administration, then turn right along the boundary for HBL.'],
 ['SAI · Cohort 1',90,94,90,86,3.14159,'School of Artificial Intelligence, formerly Cohort 1. The striped arch is on your right as you come through the Main Gate.'],
 ['Jamia Masjid',-7,99,-7,64,3.14159,'Cross the palm drive from the Greens. Low hedges and clipped trees line the gold-edged openings by the masjid.'],
 ['STD · Design & Textiles',-74,136,-74,114,3.14159,'Look across the small lawn from the South Gate side for four scalloped arches below five smaller openings and the broad steps.'],
 ['SCA',-6,148,-6,143,3.14,'Reach the commerce block along the lane behind the masjid.'],
 ['SST 2 · Cohort 2',37,99,37,68,3.14159,'Cohort 2 stands near Admin and the masjid. Its windows light up at dusk.'],
 ['South Gate',-129,151,-111,142,1.97,'The south entrance connects the design school to the angled, tree-lined road.'],
 ['Zero Point',-106,82,-102,81.8,-.46,'Turn at the corner where Palm Drive meets South Drive. The aircraft faces this bend from the edge of the Greens. Walk around the jet for a side view, or press J.'],
 ['Admissions',69,-68,73,-76,.30,'The admissions side of North Block is close to UMT Road.'],
 ['Cafeteria · Back side',86,-86,86,-65,0,'The rear lane passes the back of the cafeteria and continues behind the original academic wings.'],
 ['Symposium Café',83,-28,91,-38,2.47,'Look for the café beside the library, opposite the entrance road. There is also a counter near the design school.'],
 ['STD2 · Design wing',-53,138,-56,120,3.14159,'An approximate second design wing beside SDT. Its separate footprint and name are unconfirmed. SST 2 is marked separately.'],
 ['Flag Area',-9,-41,-16,-25,-0.4,'The flags flank the lawn in front of the new arcade. Turn around for an unobstructed view across the Greens.'],
 ['Faculty Parking',40,164,57,168,1.42,'The west-side car park sits between the administrative and teaching blocks.'],
 ['Girls Gate · North Gate 2',103,69.9,115.3,71,1.47,'The blue metal pedestrian gate is just left of the white car gate when facing campus from UMT Road. The university plan labels this opening North Gate 2.'],
 ['Happiness Center',94,-23,86,-19,-1.17,'At the white portico, look for the dark glass doors and blue lettering. The entrance details follow the opening photos. Its position is approximate.'],
 ['UMT Letters',21,40,3,40,-1.57,'Look back from UMT Greens toward C Solar for the freestanding white letters.'],
 ['Jet 1203 · Plane Area',-95,71,-85.2,77.7,.656,'At Zero Point, look over the clipped UMT hedge toward the silver jet. Walk around either side for the 1203 marking, twin canopy and roundels.'],
 ['ILM Office',-111,163,-111,154,2.91,'Continue past STD towards South Gate. This office follows the campus directions provided for the game. Its exact entrance is estimated.'],
 ['Juice Corner',67,-113,66,-110.1,0,'Just past the cafeteria, find the fresh fruit counter by the photocopy shops behind the Main Building.'],
 ['Photocopy & Binding',50,-113,56,-109.58,0,'The print shops share the rear lane with Juice Corner, behind the academic blocks.'],
 ['HBL Bank',98,161,101.7,158,2.105,'The campus branch is beside Administration. The narrow link beside Cohort 1 leads back to Palm Drive.'],
 ['Cohort 1 · Rear Lane',76,146,62,146,-1.57,'Pass behind the School of AI, between its rear windows and the Administration offices.'],
 ['South Gate Reception',-121,157,-118,151,2.68,'The campus plan places the reception on the design school side of South Gate.'],
 ['Symposium · STD',-96,135,-95,127.3,3.03,'Outdoor seating and the café counter stand beside the design school.'],
 ['Electric Shuttle',63,75,63.6,80.5,.12,'A blue campus shuttle stands by the parking apron near the palm road. Its bay is illustrative.'],
 ['Cricket Pitch',-1,26,-19,25,-1.62,'Stand at the edge of the worn strip and look towards the wickets and C Solar.'],
 ['Student Parking',109,30,108,44,-1.12,'The parking area across UMT Road has covered rows of vehicles. Its extent is compressed in the model.'],
 ['South Drive',-92,12,-98,40,-.21,'Travel the tree-lined road along the angled edge of the Greens to South Block. Watch the roadside channel fill in the monsoon.'],
 ['Palm Drive',-39,82,7,82,1.57,'Follow the black and yellow kerb from Main Gate past the mosque to the aircraft at Zero Point.'],
 ['Solar Crossing',28,-39,26,-30,-.145,'The twin lanes of C Solar open onto the academic walkway near the flags and library.']
].map(([name,x,z,sx,sz,yaw,note],i)=>({name,x,z,sx,sz,yaw,note,i}))
// North is positive x, west is positive z. The approach follows the palm drive.
// Outer corners and the road behind the canteen are a sequence of tangent bends.
export const roads=[[-107,82,114,82,7.3],[-130,153,-107,82,7.3],[-107,82,-67,-107,7.3],[-67,-107,-65,-114,7.3],[-65,-114,-60,-118,7.3],[-60,-118,61,-128,7.3],[89,-139,114,84,10.6],[114,84,114,191,10.6],[61,-128,72,-126,7.3],[72,-126,79,-120,7.3],[79,-120,82,-112,7.3],[82,-112,98,82,7.3],[76,-48,102,-48,7],[58,82,58,185,5.5],[16,82,16,184,5.4],[-36,82,-36,182,5.4],[-35,182,98,182,5.6],[-130,153,-108,153,6],[-108,153,-108,188,6],[-108,188,-36,182,5.7],[98,82,99,182,5.1]]
export const paths=[[0,-39,0,-95,10],[-77,-44,88,-44,6.6],[28,-44,28,80,6.6],[-99,74,28,74,3.1],[-100,74,-76,-45,3],[37,-44,37,80,4.2],[29,-29,48,-29,7],[28,6,48,6,9],[-7,82,-7,104,6],[-98,90,98,90,3.5],[-34,144,15,144,3.6],[-36,135,-107,135,3.4],[-74,83,-74,143,4.5],[-48,84,-48,135,2.8],[-103,126,-35,126,2.8],[-76,-51,37,-51,6.5],[0,-72,42,-72,3.8],[-42,-72,0,-72,3.8],[37,83,37,104,5.1],[80,62,80,104,5],[74,-109,74,-47,4.7],[31,-84,40,-84,5],[37,-108,37,-52,5],[16,146,58,146,4.7],[80,140,80,153,4.6],[95,69.9,114,69.9,3.92],[89,-23,97,-23,3],[76,-88,81,-88,2.6],[74,-102,70,-112,4],[71,-112,32,-112,3.9],[58,146,99,146,3.7],[-109,154,-122,154,3],[-113,153,-113,164,3],[25.9,-38,25.9,73,3],[30.1,-38,30.1,73,3]]
export const lots=[[-52,-89,25,40],[-26,-103,28,16],[0,-104,27,18],[26,-105,24,17],[54,-88,30,42],[0,-59,82,15],[61,-28,32,25],[62,6,34,37],[79,-88,5.7,30],[-7,122,39,36],[-74,164,53,37],[-51,162,12,31],[-7,162,41,20],[37,121,32,36],[79,121,34,39],[76,163,29,22],[94,161,5,19],[79.2,-28,5,15],[-96,140,12,5],[-115,171,15,12],[66,-117,9,4],[51,-117,18,4],[97,-23,4,9],[-123,161,5,5],[63,75,5,2]]
export const minX=z=>z<82?-107+(82-z)*.212:-107-(z-82)*.324
export const clamp=(x,a,b)=>Math.max(a,Math.min(b,x))
export function roadDist(x,z,[a,b,c,d,w]){
 const t=clamp(((x-a)*(c-a)+(z-b)*(d-b))/((c-a)**2+(d-b)**2),0,1)
 return Math.hypot(x-a-(c-a)*t,z-b-(d-b)*t)-w/2
}
// Raised footways run beside the roads and drop to the carriageway at junctions and path crossings.
export const KERB=.15
export const crossing=(x,z,own)=>roads.some((r,j)=>j!==own&&roadDist(x,z,r)<.3)||paths.some(p=>roadDist(x,z,p)<-.15)
export function footing(x,z){
 let on=false
 for(const r of roads){const d=roadDist(x,z,r);if(d<.1)return 0;if(d<2)on=true}
 return on&&!paths.some(p=>roadDist(x,z,p)<-.15)?KERB-.035:0
}
// Depth of the monsoon flood inside the kerbs of the Greens: 0 at the bank, 1 in the basin.
export function flooding(x,z){
 const bank=Math.min(x+97.15-(74-z)*.212,23.3-x,z+38.85,71.5-z)
 return bank<=0?0:Math.min(1,.45+bank/14)
}
export const blocks=[]
export function solid(x,z,w,d,h=12){blocks.push({x,z,w:w/2,d:d/2,h})}
export function free(x,z,r=.33,height=0){
 if(x<minX(z)-4+r||x>Math.min(119,110+.11*z)-r||z<Math.max(-132,-126-x*.083)-r||z>192-r)return false
 for(const b of blocks)if(b.h>height&&Math.abs(x-b.x)<b.w+r&&Math.abs(z-b.z)<b.d+r)return false
 return true
}
export function nearest(x,z,r){
 if(r>1)return parking(x,z)
 if(free(x,z,r)) return [x,z]
 for(let d=.25;d<40;d+=.25)for(let a=0;a<6.28;a+=.19)if(free(x+d*Math.sin(a),z+d*Math.cos(a),r))return [x+d*Math.sin(a),z+d*Math.cos(a)]
 return [0,-25]
}
// The suggested circuit goes from the gate around the west side, then around
// the lawn and through the academic blocks. Pins keep their original map IDs.
export const circuit=[10,12,33,32,11,24,16,36,13,15,22,14,35,29,34,17,40,18,28,39,1,37,2,23,0,3,4,31,30,9,20,19,8,26,21,5,41,6,7,27,38,25]
export const gate=places[10]
// Cost field shared by the three routing networks. Distances are in scene metres.
const W=284,H=332,size=W*H,lane=new Uint8Array(size)
const ix=(x,z)=>(Math.round(z)+135)*W+Math.round(x)+154
const cx=i=>i%W-154,cz=i=>Math.floor(i/W)-135
const moves=[-1,1,W,-W,W-1,W+1,-W-1,-W+1]
let painted=false
function paintLanes(){
 if(painted)return
 for(let lines of [paths,roads])for(let l of lines){
  let [x,z,u,v,w]=l,r=w/2+1.25
  for(let j=Math.floor(Math.min(x,u)-r);j<=Math.max(x,u)+r;j++)
   for(let k=Math.floor(Math.min(z,v)-r);k<=Math.max(z,v)+r;k++){
    let d=roadDist(j,k,l)
    if(d<.15)lane[ix(j,k)]=lines===roads?2:1
    else if(!lane[ix(j,k)]&&d<1.6&&lines===roads)lane[ix(j,k)]=1
   }
 }
 painted=true
}
// Vehicle destinations project to the connected road graph. This also handles
// switching to a car midway across the Greens or under a walkway.
let connected
const edges=new Uint8Array(size)
function traceLane(x,z,u,w){
 for(let step=1;step<12;step++)
  if(!drivable(x+(u-x)*step/12,z+(w-z)*step/12))return false
 return true
}
export const drivable=(x,z)=>free(x,z,1.29)&&!(x>92.7&&x<97.7&&Math.abs(z+48)<4.8)&&!(x>100.2&&x<106&&Math.abs(z-69.9)<4.7)&&roads.some(r=>roadDist(x,z,r)<=-1.16)
function streetGrid(){
 if(connected)return connected
 const ok=new Uint8Array(size),q=[ix(100,82)]
 for(let i=0;i<size;i++)if(lane[i]===2&&drivable(cx(i),cz(i)))ok[i]=1
 for(let i=0;i<size;i++)if(ok[i])for(let k=0;k<8;k++){
  const j=i+moves[k]
  if(ok[j]&&traceLane(cx(i),cz(i),cx(j),cz(j)))edges[i]|=1<<k
 }
 connected=new Uint8Array(size);connected[q[0]]=1
 for(let i=0;i<q.length;i++)for(let d of [-1,1,W,-W]){
  let j=q[i]+d
  if(ok[j]&&!connected[j]&&(edges[q[i]]&(1<<moves.indexOf(d)))){connected[j]=1;q.push(j)}
 }
 return connected
}
export function parking(x,z){
 paintLanes()
 let grid=streetGrid(),n=ix(x,z)
 if(grid[n])return [cx(n),cz(n)]
 let score=Infinity,best
 for(let i=0;i<size;i++)if(grid[i]){
  const s=(cx(i)-x)**2+(cz(i)-z)**2
  if(s<score){score=s;best=i}
 }
 return [cx(best),cz(best)]
}
export function navigator(radius){
 paintLanes()
 const grid=new Float32Array(size),costs=radius>1?[6,3,1]:radius>.35?[1.84,1,1]:[1.28,1,1.1]
 for(let i=0;i<size;i++)if(radius>1?streetGrid()[i]:free(cx(i),cz(i),Math.max(.54,radius+.075)))grid[i]=costs[lane[i]]
 const next=new Int32Array(size),dist=new Float64Array(size),heap=new Int32Array(size+1),pos=new Int32Array(size)
 let count=0,previous=null
 function push(v,d){
  dist[v]=d
  let j=pos[v]||++count
  while(j>1&&d<dist[heap[j>>1]]){heap[j]=heap[j>>1];pos[heap[j]]=j;j>>=1}
  heap[j]=v;pos[v]=j
 }
 function pop(){
  const v=heap[1],last=heap[count--]
  pos[v]=-1
  if(count){
   let j=1
   while(j*2<=count){
    let k=j*2
    if(k<count&&dist[heap[k+1]]<dist[heap[k]])k++
    if(dist[last]<=dist[heap[k]])break
    heap[j]=heap[k];pos[heap[j]]=j;j=k
   }
   heap[j]=last;pos[last]=j
  }
  return v
 }
 // Reverse Dijkstra is reused as the player moves or turns around.
 function aim(dest){
  previous=dest;next.fill(-1);dist.fill(Infinity);pos.fill(0);count=0
  const [tx,tz]=radius>1?parking(dest.x,dest.z):[dest.x,dest.z]
  for(let j=-5;j<=5;j++)for(let k=-5;k<=5;k++){
   let i=ix(tx+j,tz+k),d=Math.hypot(tx-cx(i),tz-cz(i))
   if(grid[i]&&d<=(radius>1?1.25:5.8))push(i,d*1.22)
  }
  while(count){
   const i=pop()
   for(let k=0;k<8;k++){
    let offset=moves[k],j=i+offset
    if(!grid[j]||pos[j]===-1||radius>1&&!(edges[i]&(1<<k)))continue
    if(k>=4&&(!grid[i+Math.sign(offset)*W]||!grid[j-Math.sign(offset)*W]))continue
    let d=dist[i]+(grid[i]+grid[j])*(k>=4?.70710678:.5)
    if(d>=dist[j])continue
    next[j]=i;push(j,d)
   }
  }
 }
 return (x,z,dest)=>{
  if(previous!==dest)aim(dest)
  let a=ix(x,z)
  if(!Number.isFinite(dist[a])||radius>1&&!traceLane(x,z,cx(a),cz(a))){
   let best=Infinity
   for(let i=-3;i<=3;i++)for(let j=-3;j<=3;j++){
    let b=ix(x+i,z+j),d=Math.hypot(x-cx(b),z-cz(b))
    if(!Number.isFinite(dist[b])||d>=best)continue
    let clear=radius<=1||traceLane(x,z,cx(b),cz(b))
    for(let k=1;k<=6;k++)if(!free(x+(cx(b)-x)*k/6,z+(cz(b)-z)*k/6,radius)){clear=false;break}
    if(clear){a=b;best=d}
   }
  }
  let result=[]
  while(a!==-1&&Number.isFinite(dist[a])){result.push([cx(a),cz(a)]);a=next[a]}
  return result
 }
}
