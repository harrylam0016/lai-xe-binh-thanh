const out=[];const m=await import('/js/player.js');resume();G.money=2e7;
const ok=()=>isFinite(P.x+P.z+P.y+P.v+P.yaw+P.steer+P.pitch+P.roll+P.spin+cam.position.x+cam.position.y+cam.position.z+cam.fov);
for(const kind of ['bike','car','suv','bus'])for(const fps of [60,30,20])for(const wet of [0,1])for(const mode of ['thang','re','buong','gat']){
P.set(kind);U.uWet.value=wet;place(-150,20,undefined,'Nguyễn Gia Trí');P.steer=0;P.cam.mode=0;traffic.v.forEach(v=>{if(Math.hypot(v.x-P.x,v.z-P.z)<40)v.dead=1;});
const key=(w,s,a)=>{K.KeyW=w;K.KeyS=s;K.KeyA=a;K.KeyD=0;};let bad=null,vb=0,vf=0;const run=(t,w,s,a,tag)=>{key(w,s,a);for(let i=0;i<t*fps&&!bad;i++){traffic.v.forEach(v=>{if(Math.hypot(v.x-P.x,v.z-P.z)<14)v.x+=500;});try{tick(1/fps);}catch(e){bad=tag+' VANG LOI v='+P.v;}if(!bad&&!ok())bad=tag+' v='+P.v;vb=Math.min(vb,P.v);}};
const st=mode==='re'?1:0;run(2,0,1,st,'lui');if(mode==='buong')run(1,0,0,0,'buong');if(mode==='gat')for(let i=0;i<8;i++){run(.35,1,0,0,'gat toi');run(.35,0,1,0,'gat lui');}run(3,1,0,st,'toi');vf=P.v;key(0,0,0);
if(bad||vf<2||vb>-.8)out.push([kind,fps,wet,mode,bad||'cham',vb.toFixed(1),(+vf).toFixed(1)].join(' '));
if(bad){P.v=0;P.yaw=0;P.x=-150;P.z=20;P.y=0;P.steer=P.pitch=P.roll=P.spin=P.acc=P.lean=0;Object.assign(P.cam,{ox:0,oy:0,sh:0,k:undefined,sy:undefined,py:undefined,x:-150,y:5,z:20,yaw:0});cam.fov=58;cam.updateProjectionMatrix();}}
return {so_ca:96,loi:out.length,vd:out.slice(0,12)};
