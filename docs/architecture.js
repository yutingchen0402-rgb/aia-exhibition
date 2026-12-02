
function architecturalStudy(project, canvas, lift=null){
  const parts=[];
  const box=(x,y,z,w,h,d,material="stone",photo=null)=>parts.push({x,y,z,w,h,d,material,photo});
  const frame=(x,y,z,w,h,d)=>box(x,y,z,w,h,d,"frame");
  switch(project.id){
    case "001": // The stepped tower opens into planted double-height terraces.
      for(let i=0;i<4;i++){
        const x=[0,-7,-2,5][i],z=[0,3,-2,0][i],y=i*33;
        if(i){box(x+9,y-7,z+3,26,8,22,"amber");frame(x,y-7,z,48,8,30);}
        box(x,y,z,50,25,33,"screen",2);
      }
      frame(7,122,3,41,12,26);
      break;
    case "002": // Cut a continuous arch through each travertine pavilion.
      box(-9,0,3,135,2,48,"plinth");
      box(61,3,17,53,39,28,"arch");
      box(38,4,9,12,21,11,"amber");
      box(0,3,0,69,54,31,"arch");
      frame(0,57,0,69,9,31);
      break;
    case "003": // Inhabited terraces and aerial walkways around a public void.
      box(-8,0,0,138,3,53,"plinth");
      box(4,3,3,49,15,32,"glass",2); box(83,3,6,35,21,30,"glass",1);
      box(-2,18,-1,62,4,40); box(76,24,3,48,4,36);
      frame(10,22,5,39,16,25); box(11,38,3,43,4,32);
      box(48,29,15,43,3,10,"amber");frame(50,32,15,39,5,10);
      box(90,28,8,28,14,24,"glass",0); box(86,42,6,36,3,29);
      for(let i=0;i<7;i++)box(48+i*4,1,-3,4,17-i*2,13);
      break;
    case "004": // Open shop bays on a continuous street, with the green ArtHouse frontage.
      box(-6,0,-6,128,2,39,"plinth");
      for(let i=0;i<3;i++){
        const x=i*37,h=[30,38,32][i];
        box(x,2,16,30,h,3,"shop",i===0?0:2);
        box(x,2,0,2,h,19,"jade");box(x+28,2,0,2,h,19,"jade");
        box(x,h,0,30,3,21,"jade");frame(x,h+3,1,30,8,16);
        box(x,23,-5,30,2,16,i===1?"amber":"jade");
      }
      break;
    case "005": // The illuminated archive table and drawers pulled into the aisle.
      frame(-4,0,7,120,46,29);
      box(0,3,23,109,29,2,"glass",1);
      for(let i=0;i<4;i++){
        const x=i*28;
        box(x,2,1,24,20,19,"stone");
        for(let j=0;j<3;j++)box(x+1,4+j*6,-(i===j?12:1),22,3,15,"drawer");
      }
      box(-3,22,-2,115,2,28,"light");box(6,43,13,97,1.4,3,"light");
      break;
  }
  const screen=canvas.getContext("2d");
  canvas.width=900;canvas.height=420;
  const layers=Array.from({length:2},()=>{
    const surface=document.createElement("canvas");
    surface.width=900;surface.height=420;return surface;
  });
  const projectPoint=(x,y,z)=>[x+.76*z,-y-.20*x+.35*z];
  const corners=parts.flatMap(v=>[0,v.w].flatMap(x=>[0,v.h].flatMap(y=>[0,v.d].map(z=>projectPoint(v.x+x,v.y+y,v.z+z)))));
  const xs=corners.map(q=>q[0]),ys=corners.map(q=>q[1]);
  const left=Math.min(...xs),right=Math.max(...xs),top=Math.min(...ys),bottom=Math.max(...ys);
  const scale=Math.min(700/(right-left),390/(bottom-top));
  const images=new Map();
  const tx=540-(right+left)*scale/2,ty=210-(bottom+top)*scale/2;
  // Floor, depth and foreground cut determine where people pass behind the facade.
  const routes={
    "001":{y:58,z:0,entry:-2,end:38,cut:6,height:8},
    "002":{y:3,z:6,entry:0,end:58,cut:3,height:12},
    "003":{y:22,z:8,entry:-2,end:52,cut:5,height:8},
    "004":{y:2,z:5,entry:0,end:103,cut:1,height:10},
    "005":{y:2,z:-5,entry:0,end:102,cut:2,height:10}
  };
  const route=routes[project.id];
  const [entryX,entryY]=projectPoint(route.entry,route.y,route.z).map((v,i)=>v*scale+(i?ty:tx));
  const exitX=entryX+(route.end-route.entry)*scale;
  const shaftX=46,shaftY=entryY+Math.min(34,(entryX-shaftX)*.13);
  function paintLayer(surface,items){
    const c=surface.getContext("2d");
    c.setTransform(1,0,0,1,0,0);c.clearRect(0,0,900,420);
    c.setTransform(scale,0,0,scale,tx,ty);c.lineJoin="round";
    for(const v of items){
      const {x,y,z,w,h,d,material:m}=v;
      const point=(u,t,k)=>projectPoint(x+u,y+t,z+k);
      const rect=(k)=>[point(0,0,k),point(w,0,k),point(w,h,k),point(0,h,k)];
      const poly=(pts,fill,stroke="#afa99a",weight=1.4)=>{
        c.beginPath();pts.forEach(([a,b],i)=>i?c.lineTo(a,b):c.moveTo(a,b));c.closePath();
        if(fill){c.fillStyle=fill;c.fill();}
        if(stroke){c.strokeStyle=stroke;c.lineWidth=weight/scale;c.stroke();}
      };
      const line=(a,b,color,width=1.5)=>{c.beginPath();c.moveTo(...a);c.lineTo(...b);c.strokeStyle=color;c.lineWidth=width/scale;c.stroke();};
      const amber="#ffba78",edge="#d3c8ad";
      if(m==="frame"){
        poly(rect(d),null,"#997659");poly(rect(0),null,edge);
        for(const u of [0,w])for(const t of [0,h])line(point(u,t,0),point(u,t,d),"#dba87c");
        continue;
      }
      if(m==="arch"){
        const ring=k=>{const pts=[point(0,0,k),point(0,h,k),point(w,h,k),point(w,0,k)];
          for(let i=0;i<=36;i++){const a=i*Math.PI/36;pts.push(point(w/2+Math.cos(a)*w*.44,Math.sin(a)*h*.78,k));}return pts;};
        poly(ring(d),"#56534c");
        for(let i=0;i<36;i++){const arc=(j,k)=>point(w/2+Math.cos(j*Math.PI/36)*w*.44,Math.sin(j*Math.PI/36)*h*.78,k);
          poly([arc(i,0),arc(i+1,0),arc(i+1,d),arc(i,d)],'hsl(32 40% '+(27+25*Math.sin(i*Math.PI/36))+'%)',null);}
        poly([point(w,0,0),point(w,0,d),point(w,h,d),point(w,h,0)],"#655e52");
        poly(ring(0),"#e8dfca",edge);
        continue;
      }
      const tones={amber:["#df945c","#784528","#ffc582"],jade:["#2d6757","#173d37","#94c8ab"],glass:["#92958b","#364742","#c9d4c0"],screen:["#bcbdad","#5d645e","#f5e1b1"],drawer:["#c4b8a4","#645d56","#f3dec2"],plinth:["#53574f","#333831","#969886"],light:["#fff1d3","#d4ab71","#fff7e3"],shop:["#e5dbc4","#625f55","#e7cab2"],stone:["#bbb9a9","#64685e","#e7e4d6"]};
      const [front,side,base]=tones[m];
      const shadow=c.createLinearGradient(...point(w,h,0),...point(w,0,d));
      shadow.addColorStop(0,side);shadow.addColorStop(1,"#252c2c");
      poly([point(w,0,0),point(w,0,d),point(w,h,d),point(w,h,0)],shadow);
      poly([point(0,0,0),point(w,0,0),point(w,0,d),point(0,0,d)],base);
      poly(rect(0),front,edge);
      const img=images.get(v.photo);
      if(img&&img.complete&&img.naturalWidth){
        const [ox,oy]=point(0,h,0);
        c.save();c.transform(1,-.20,0,1,ox,oy);
        const crop=Math.max(w/img.naturalWidth,h/img.naturalHeight),sw=w/crop,sh=h/crop;
        c.globalAlpha=m==="screen"?.55:.9;
        c.drawImage(img,(img.naturalWidth-sw)/2,(img.naturalHeight-sh)/2,sw,sh,0,0,w,h);c.restore();
      }
      if(m==="screen")for(let j=2;j<h;j+=3)line(point(0,j,0),point(w,j,0),"#e3d9c5",1.6);
      if(m==="drawer")line(point(2,h*.65,0),point(w-2,h*.65,0),"#292720",2);
      if(m==="amber"||m==="light")line(point(0,h,0),point(w,h,0),amber,3);
    }
  }
  function rebuild(){
    paintLayer(layers[0],parts.slice(0,route.cut));
    paintLayer(layers[1],parts.slice(route.cut));
  }
  for(const n of new Set(parts.map(v=>v.photo).filter(n=>n!==null))){
    const img=new Image();images.set(n,img);img.onload=rebuild;img.src=photoSrc(project.id,n);
  }
  rebuild();
  const deckColor=screen.createLinearGradient(shaftX,shaftY,entryX,entryY);
  deckColor.addColorStop(0,"#697170");deckColor.addColorStop(.75,"#c2b9a2");deckColor.addColorStop(1,"#f1cea3");
  function bridge(){
    const c=screen;
    c.beginPath();c.moveTo(shaftX-7,shaftY);c.lineTo(entryX+5,entryY);
    c.lineTo(entryX+17,entryY+5);c.lineTo(shaftX+5,shaftY+6);c.closePath();c.fillStyle=deckColor;c.fill();
    c.beginPath();c.moveTo(shaftX+5,shaftY+6);c.lineTo(entryX+17,entryY+5);c.lineTo(entryX+17,entryY+10);c.lineTo(shaftX+5,shaftY+12);c.closePath();c.fillStyle="#534e46";c.fill();
    c.strokeStyle="#d8af7c";c.lineWidth=1.8;c.beginPath();
    c.moveTo(shaftX,shaftY-13);c.lineTo(entryX,entryY-13);
    for(let n=0;n<=5;n++){const t=n/5,x=shaftX+t*(entryX-shaftX),y=shaftY+t*(entryY-shaftY);c.moveTo(x,y);c.lineTo(x,y-13);}
    c.stroke();
  }
  function walker(x,y,h,clock,direction,coat){
    const c=screen,gait=Math.sin(clock),lift=Math.cos(clock*2)*.012;
    c.save();c.translate(x,y);c.scale(h*direction,h);c.lineCap="round";
    const limb=(points,width,color)=>{
      c.beginPath();c.moveTo(...points[0]);for(const q of points.slice(1))c.lineTo(...q);
      c.strokeStyle=color;c.lineWidth=width;c.stroke();
    };
    for(const side of [-1,1]){
      const step=side*gait;
      limb([[0,-.44+lift],[.045+step*.085,-.23],[step*.20,-.035-Math.max(0,step)*.05]],.08,side<0?"#413c36":"#202727");
    }
    limb([[0,-.48+lift],[.025,-.74+lift]],.18,coat);
    limb([[.025,-.71+lift],[-gait*.09,-.58],[-gait*.15+.045,-.48]],.055,"#463b33");
    c.beginPath();c.ellipse(.035,-.89+lift,.08,.105,0,0,Math.PI*2);c.fillStyle="#e3c2a1";c.fill();c.restore();
  }
  function elevator(now){
    const c=screen, phase=lift.phase;
    const age=reduce?4:Math.max(0,(now-lift.since)/1000);
    const riding=['joining','wait'].includes(phase);
    const rise=riding && !reduce?(1+Math.cos(age*.78))*39:0;
    const arrival=phase==='playing'?Math.min(1,age/1.65):0;
    const x=shaftX+12, floor=shaftY-rise, width=108, height=116;
    c.save();
    for(const rail of [x-46,x+46]){
      c.strokeStyle='#716c5f';c.lineWidth=2;c.beginPath();c.moveTo(rail,0);c.lineTo(rail,420);c.stroke();
    }
    for(let y=-80;y<500;y+=76){
      c.fillStyle='#504c40';c.fillRect(x-48,y+(riding&&!reduce?(age*22)%76:0),96,2);
    }
    c.fillStyle='#141e1f';c.fillRect(x-width/2,floor-height,width,height);
    c.strokeStyle='#d5bc95';c.lineWidth=3;c.strokeRect(x-width/2,floor-height,width,height);
    c.fillStyle='#dfbd8e';c.fillRect(x-width/2+3,floor-height+3,width-6,29);
    c.fillStyle='#1b2725';c.font='bold 27px Architype, Arch, sans-serif';c.textAlign='center';c.fillText('AIA',x,floor-height+26);
    const opening=['choose','playing','sending'].includes(phase)?Math.min(1,age*2):0;
    const panel=(width-8)*(1-opening*.88)/2;
    const glass=c.createLinearGradient(x-52,0,x+52,0);
    glass.addColorStop(0,'#67736c');glass.addColorStop(.48,'#323f3d');glass.addColorStop(1,'#849088');
    c.fillStyle=glass;c.fillRect(x-50,floor-80,panel,77);c.fillRect(x+50-panel,floor-80,panel,77);
    const target=x+(exitX-x)*arrival;
    const base=arrival===0?floor:target<entryX?shaftY+(entryY-shaftY)*(target-shaftX)/(entryX-shaftX):entryY-(target-entryX)*.20;
    walker(target,base,Math.max(38,route.height*scale),arrival>0&&arrival<1?age*12:0,1,'#ce9360');
    c.restore();
  }
  let last=-Infinity;
  function animate(now){
    if(!canvas.isConnected)return;
    if(now-last>=50){
      last=now;const clock=reduce?3:now/1000;
      screen.clearRect(0,0,900,420);bridge();screen.drawImage(layers[0],0,0);
      if(lift)elevator(now);
      else for(let k=0;k<2;k++){
        const t=(clock/(k?20:25)+Number(project.id)*.16+k*.54)%2,progress=t<1?t:2-t;
        const x=shaftX+10+(exitX-shaftX-10)*progress;
        const y=x<entryX?shaftY+(entryY-shaftY)*(x-shaftX)/(entryX-shaftX):entryY-(x-entryX)*.20;
        walker(x,y,Math.max(19,route.height*scale),clock*6.3+k*2,t<1?1:-1,k?"#b77743":"#283e42");
      }
      screen.drawImage(layers[1],0,0);
    }
    requestAnimationFrame(animate);
  }
  requestAnimationFrame(animate);
}
