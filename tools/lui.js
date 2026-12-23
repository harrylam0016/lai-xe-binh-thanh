const m=await import('/js/player.js');resume();G.money=2e7;const o=[];
for(const [kind,wet] of [['car',0],['car',1],['suv',0]]){P.set(kind);U.uWet.value=wet;place(-150,20,undefined,'Nguyễn Gia Trí');P.steer=0;traffic.v.forEach(v=>{if(Math.hypot(v.x-P.x,v.z-P.z)<40)v.dead=1;});
const T=[];const run=(t,w,s,a)=>{K.KeyW=w;K.KeyS=s;K.KeyA=a;K.KeyD=0;for(let i=0;i<t*30;i++){traffic.v.forEach(v=>{if(Math.hypot(v.x-P.x,v.z-P.z)<14)v.x+=500;});tick(1/30);if(i%10===0)T.push([P.x.toFixed(1),P.z.toFixed(1),P.yaw.toFixed(2),P.v.toFixed(1)].join(','));}};
run(2,0,1,1);T.push('|');run(4,1,0,1);T.push('|');run(2,0,1,0);T.push('|');run(4,1,0,0);K.KeyW=0;o.push(kind+wet+': '+T.join(' '));}
return o;
