const out=[];const cv={x:P.x,z:P.z,yaw:P.yaw};let red=0,cross=0,ov=0,ovn=0,samp=0,dead=0;const pv=new Map();const DT=1/30,N=NSEC*30;let spd={},cnt={};
for(let f=0;f<N;f++){sig.update(DT);traffic.update(DT,cv,P,0);
 for(const v of traffic.v){const st=v.e.stop[v.dir];const q=pv.get(v.id);if(st){const D=v.e.len-v.s-st.dist-v.L/2;if(q&&q[0]===v.e&&q[1]>0&&D<=0&&!v.sk){cross++;if(sig.red(st.S,st.ph)>.6&&!((v.nx?.turn||0)>.6&&v.ty.bike))red++;}pv.set(v.id,[v.e,D]);}}
 if(f%150===0&&f>300){const a=traffic.v;samp+=a.length;for(let i=0;i<a.length;i++)for(let j=i+1;j<a.length;j++){const p=a[i],q=a[j],dx=q.x-p.x,dz=q.z-p.z;if(dx*dx+dz*dz>36||Math.abs(p.y-q.y)>1.5)continue;const lx=Math.abs(dx*p.fx+dz*p.fz),ly=Math.abs(dx*-p.fz+dz*p.fx),c=Math.abs(p.fx*q.fx+p.fz*q.fz);if(lx<(p.L+q.L)/2*.85&&ly<(p.W+q.W)/2*.75&&c>.8)ov++;}
  for(const v of a){const n=v.e.name||'cls'+v.e.cls;spd[n]=(spd[n]||0)+v.v*3.6;cnt[n]=(cnt[n]||0)+1;}}
 if(f%900===899)out.push([traffic.v.length,traffic.stats.stopped,traffic.v.filter(v=>v.stuck>25).length]);}
return {hour:sky.hour,out,cross,red,overlapPct:+(ov/samp*100).toFixed(2),top:Object.entries(cnt).sort((a,b)=>b[1]-a[1]).slice(0,7).map(([n,c])=>[n,Math.round(c/((N/150)-2)),+(spd[n]/c).toFixed(1)+' km/h'])}
