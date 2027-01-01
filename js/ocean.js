/* ==========================================================================
   Cảnh Đại dương của ô chat (js/season-prompt.js chỉ tải tệp này khi người xem chọn Ocean).
   Vẽ 3D bằng WebGL2, không dùng thư viện. Khối cá, da và mắt dựng trong Blender (ngoài repo: ca-voi-blender/), xuất ra assets/orca/:
   orca.bin khối nửa thân, orca-c màu, orca-n pháp tuyến, orca-r độ nhám và khe, orca-e da quanh mắt, orca-m đốm trắng và vành mí, orca-i tròng mắt.
   - Nước là một khối có mặt trước và mặt trên, sóng là dãy cột nối nhau bằng lò xo, con trỏ lướt qua thì dồn thành sóng
   - Cá voi sát thủ: thân uốn theo đúng đường nhảy, da căng và ướt, ánh trời dịu trên lưng, nửa thân còn lại soi gương lúc vẽ
   - Gửi câu hỏi: nước tối dần, con trỏ thành đèn rọi, mắt cá mở ra và nhìn theo đèn, rồi cá phóng lên và lặn xuống
   - Giữ rồi kéo trên mặt nước: cũng cảnh đó, kéo dài tới lúc thả tay
   - Âm thanh tự tổng hợp, chỉ kêu sau khi người xem đã bấm vào trang; có nút tắt trong ô, nhớ ở localStorage 'seaSound'
   ========================================================================== */
(function () {
  'use strict';
  const TAU = Math.PI * 2, rnd = Math.random, clamp = (v, a, b) => Math.max(a, Math.min(b, v)), mix = (a, b, t) => a + (b - a) * t, soft = (a, b, v) => { const t = clamp((v - a) / (b - a), 0, 1); return t * t * (3 - 2 * t); };

  /* ------------------------------------------------------------------ khối cá voi từ Blender: x dọc thân (0 là mõm, 1 là khe đuôi), y lên lưng, z sang bên; đơn vị là chiều dài thân */
  /* điện thoại đang lướt thì khoan dựng cảnh, khoan nạp ảnh da cá: đợi trang đứng lại một nhịp, không thì cú lướt bị khựng */
  let cuon = -1e9; const hep = matchMedia('(max-width: 959px)'); addEventListener('scroll', () => { cuon = performance.now(); }, { passive: true });
  const yen = (toi = 0) => new Promise(r => { const k = () => hep.matches && performance.now() - cuon < 180 ? setTimeout(k, 60) : r(); setTimeout(k, toi); });
  const GOC = document.currentScript && document.currentScript.src || 'js/ocean.js', DOI = '?v=6'; let kho = null;
  const taiCa = () => kho || (kho = (async () => {
    const u = t => new URL('../assets/orca/' + t + DOI, new URL(GOC, location.href)).href, anh = async t => { const i = new Image(); i.src = u(t); await i.decode(); return i; };
    const [b, mau, phap, da, trong, nham, vet] = await Promise.all([fetch(u('orca.bin')).then(r => { if (!r.ok) throw r.status; return r.arrayBuffer(); }), anh('orca-c.webp'), anh('orca-n.webp'), anh('orca-e.webp'), anh('orca-i.webp'), anh('orca-r.webp'), anh('orca-m.webp')]); const [nv, ni] = new Uint32Array(b, 0, 2);
    return { D: new Uint8Array(b, 8, nv * 12), I: new Uint16Array(b, 8 + nv * 12, ni), anh: [mau, phap, da, trong, nham, vet] };
  })().catch(e => { kho = null; throw e; }));
  function dungNho() {   // cá nhỏ: thân thoi 3D, có vây đuôi
    const D = [], I = [], R = 9, C = 8, r = t => Math.pow(Math.sin(Math.PI * Math.pow(t, .72)), .85); for (let i = 0; i <= R; i++) for (let j = 0; j <= C; j++) { const t = i / R, a = j / C * TAU, q = i === R ? .13 : Math.max(.02, r(t)); D.push(1 - t * 1.62, Math.sin(a) * q * .30, Math.cos(a) * q * .19); } for (let i = 0; i < R; i++) for (let j = 0; j < C; j++) { const a = i * (C + 1) + j, b = a + C + 1; I.push(a, b, a + 1, a + 1, b, b + 1); }
    let g = D.length / 3; D.push(-.52, .05, 0, -.52, -.05, 0, -1.05, .36, 0, -.86, 0, 0, -1.05, -.36, 0); I.push(g, g + 3, g + 2, g, g + 1, g + 3, g + 1, g + 4, g + 3); g += 5; D.push(.3, .25, 0, -.3, .20, 0, -.24, .38, 0); I.push(g, g + 1, g + 2); return { D: new Float32Array(D), I: new Uint16Array(I) };
  }

  /* ------------------------------------------------------------------ chương trình vẽ */
  const CHUNG = `#version 300 es
precision highp float; precision highp int; precision highp sampler2D;
uniform vec4 uV, uB, uP, uE; uniform vec4 uM; uniform float uT, uD, uSang, uG, uDX, uN, uSg; uniform sampler2D uH;
/* uV lề và cỡ khung vẽ; uB rộng, cao, bo góc, tỉ lệ; uP đèn x, y, độ sáng, độ sâu; uE mắt x, y, bán kính, độ mở; uM lướt, con ngươi x, y; uSg = 1 ở giao diện sáng: nước nhạt và trong hơn */
float hs(vec2 p){ vec3 q=fract(vec3(p.xyx)*.1031); q+=dot(q,q.yzx+33.33); return fract((q.x+q.y)*q.z); }
float n1(float x){ float i=floor(x), f=x-i; f=f*f*(3.-2.*f); return mix(hs(vec2(i,7.3)),hs(vec2(i+1.,7.3)),f); }
float n2(vec2 p){ vec2 i=floor(p), f=p-i; f=f*f*(3.-2.*f); return mix(mix(hs(i),hs(i+vec2(1,0)),f.x),mix(hs(i+vec2(0,1)),hs(i+1.),f.x),f.y); }
/* giọt nước li ti đọng trên da: mỗi ô nhiều nhất một giọt tròn */
float hatDa(vec2 p){ vec2 i=floor(p), f=p-i; float r=.07+.15*hs(i+11.3); return smoothstep(r,r*.35,length(f-.25-.5*vec2(hs(i),hs(i+31.7))))*step(.60,hs(i+5.1)); }
float fb(vec2 p){ float a=.5, s=0.; for(int i=0;i<4;i++){ s+=a*n2(p); p=mat2(1.62,1.18,-1.18,1.62)*p+3.7; a*=.5; } return s; }
vec4 cot(float x){ float f=clamp(x/uDX,0.,uN), i=floor(f); return mix(texelFetch(uH,ivec2(int(i),0),0),texelFetch(uH,ivec2(int(min(i+1.,uN)),0),0),f-i); }
vec4 dat(vec2 p){ return vec4((p.x+uV.x)/uV.z*2.-1.,1.-(p.y+uV.y)/uV.w*2.,0.,1.); }
vec3 huong(){ return normalize(vec3(uE.xy-vec2(0.,uB.y*.16)-uP.xy,uP.w)); }
/* chùm đèn: x phần loe, y quầng quanh đèn */
vec2 den(vec2 p){ vec2 d=p-uP.xy; float r=length(d)+.001; vec3 t=huong(); float m=length(t.xy); vec2 a=t.xy/max(m,.001); float nua=.25+(1.-m)*.95, g=acos(clamp(dot(d/r,a),-1.,1.)), loe=1.-smoothstep(nua-.13,nua+.05,g);
  float h=uB.y, xa=exp(-pow(r/(uB.x*.285),1.8))*mix(.82,1.,smoothstep(0.,uB.x*.13,r)); return vec2(loe*xa*smoothstep(.12,.75,m)*smoothstep(0.,h*.05,r), .40*exp(-r/(h*.34))+(1.-smoothstep(.30,.80,m))*.34*exp(-r*r/(h*h*.11)))*uP.z; }
vec3 nuoc(vec2 p, float yf){ float k=clamp((p.y-yf)/(uB.y-yf),0.,1.), s=(p.x+p.y*.5)/uB.w, r=n1(s/118.+uT*.045)*.62+n1(s/47.-uT*.06+9.)*.38, r2=n1(s/19.+uT*.1+31.); r=smoothstep(.36,.80,r);
  float cao=clamp(-yf/(46.*uB.w),-.75,1.15); vec3 c=mix(mix(vec3(.098,.440,.572),vec3(.775,.908,.945),uSg),mix(vec3(.070,.335,.462),vec3(.675,.855,.908),uSg),smoothstep(0.,.40,k)); c=mix(c,mix(vec3(.030,.180,.285),vec3(.490,.735,.825),uSg),smoothstep(.26,1.,k));
  vec3 c0=c; c+=(vec3(.062,.190,.215)*r*(1.-k*.72)+vec3(.018,.05,.06)*(r2-.5)*(1.-k*.6)); c+=vec3(.022,.062,.074)*uSang*(1.-k*.6); c+=vec3(.036,.118,.130)*cao*(1.-k*.80); c+=vec3(.018,.045,.05)*exp(-(p.y-yf)/8.); c-=max(c-mix(vec3(.17,.62,.76),vec3(.90,.97,.99),uSg),0.)*.55; c=mix(c,c0+(c-c0)*vec3(1.10,.36,.28),uSg);
  return c; }
`;
  const VS_MAT = CHUNG + `layout(location=0) in vec2 a; out vec2 vP; out float vK; uniform float uTren;
float bo(float x){ float r=uB.z, d=min(x,uB.x-x); return d<r?r-sqrt(max(0.,r*r-(r-d)*(r-d))):0.; }
void main(){ float x=min(a.x,uB.x); vec4 c=cot(x); vec2 p; float g=bo(x);
  if(uTren>.5){ float q=x/uB.x, lui=.026*uB.x; p=a.y<.5?vec2(x,c.x+g):vec2(mix(lui,uB.x-lui,q),c.y+g*.9); } else p=a.y<.5?vec2(x,c.x+g):vec2(x,uB.y-g);
  vP=p; vK=a.y; gl_Position=dat(p); }`;
  /* mặt trước của khối nước, kèm cảnh dưới sâu: da cá áp sát, mắt mở dần */
  const FS_TRUOC = CHUNG + `in vec2 vP; in float vK; out vec4 o;
uniform sampler2D uDa, uTrong, uVet; float loD, loT, trongMat=0.;
/* mắt Orca, 1 đơn vị là bán kính nhãn cầu lộ ra, y hướng lên: ảnh da lấy từ Blender (anh_da, anh_vet, mo_tren, mo_duoi trong ca_voi.py). Quá đầu ảnh về phía mõm thì soi gương một dải da trơn */
vec2 cho(vec2 k){ float x=k.x; if(x<-4.2) x=-4.2-(1.8-abs(mod(-4.2-x,3.6)-1.8)); return vec2((x+6.)/14.,(k.y+2.6)/4.9583); }
vec3 da(vec2 p){
  vec2 q=(p-uE.xy)/uE.z; q.x-=uM.x; q.y=-q.y; float s=max(0.,1.-pow(abs(q.x/1.15),2.3)), yT=.86*pow(s,.64), yB=-.93*pow(s,.58), yC=-.50*pow(s,.70), tr=mix(yC,yT,uE.w), du=mix(yC,yB,uE.w);
  bool nhan=q.y<tr&&q.y>du&&uE.w>.01; vec2 k=q; if(q.y>=tr&&q.y<1.5) k.y=1.5-(1.5-q.y)*(1.5-yT)/(1.5-tr); else if(q.y<=du&&q.y>-1.4) k.y=-1.4+(q.y+1.4)*(yB+1.4)/(du+1.4);   /* mí trên kéo xuống khi nhắm, nếp da giãn theo */
  vec2 v=cho(k); vec3 t=textureLod(uDa,v,loD).rgb, m=textureLod(uVet,v,max(0.,loD-.585)).rgb; t.xy=t.xy*2.-1.; float ke=min(abs(q.y-tr),abs(q.y-du)), nham=(1.-uE.w)*smoothstep(1.5,1.1,abs(q.x)), kin=nham*exp(-ke*ke/.11); t.xy*=1.-.8*kin; t.z=mix(t.z,.66,kin*.85); float r=length(q), phu=smoothstep(1.12,.45,r)*(1.-uE.w);
  vec3 n=normalize(vec3(t.x+q.x*.62*phu,-(t.y+q.y*.62*phu),max(.25,sqrt(max(0.,1.-dot(t.xy,t.xy)))))), L=normalize(vec3(uP.xy-p,uP.w*.46)), H=normalize(L+vec3(0.,0.,1.));
  vec3 mau=vec3(.046,.070,.084)+vec3(.070,.100,.115)*m.b; float dif=max(0.,dot(n,L)), nh=max(0.,dot(n,H)), khe=smoothstep(.18,.86,t.z);
  vec3 c=mau*(.04+1.55*dif*dif)*mix(.28,1.12,khe)+vec3(.46,.66,.72)*(pow(nh,16.)*.20+pow(nh,70.)*.34)*khe+vec3(.42,.62,.68)*m.g*uE.w*(.05+.62*dif*dif);
  c=mix(c,vec3(.70,.82,.84)*(.40+.80*max(0.,dot(normalize(vec3(n.xy*.42,n.z)),L)))*mix(.80,1.03,khe),m.r);
  c*=1.-.62*nham*exp(-ke*ke/.0016);
  if(nhan){ vec2 h=normalize(uP.xy-uE.xy+.001)*vec2(1.,-1.), w=(q-uM.yz*vec2(1.,-1.))/1.10; float d=length(w), s1=max(0.,dot(normalize(vec3(q.x*.8,-q.y*.8,1.)),L)), xuyen=smoothstep(-.35,1.,-dot(w,h)/max(d,.05));   /* đèn xuyên giác mạc, làm sáng phía đối diện */
    vec3 e=vec3(.014,.022,.028)*(.4+s1); if(d<1.){ vec3 a=textureLod(uTrong,w*vec2(.5,.5)+.5,loT).rgb; e=a*vec3(.92,1.02,1.08)*(.18+.42*s1+.62*xuyen*smoothstep(.55,.97,d));
      float con=max(length((w+vec2(0.,.02))/vec2(.60,.47)),1.5-length((w-vec2(0.,.49))/vec2(.34,.28))); e=mix(vec3(.004,.008,.012),e,smoothstep(.93,1.07,con)); e*=smoothstep(1.,.985,d)*.75+.25; }
    e+=vec3(.018,.034,.046)*exp(-dot(w-h*.45,w-h*.45)/.16)*s1; vec2 lo=w-h*vec2(.40,.34); e+=vec3(.80,.95,.98)*smoothstep(.115,.06,length(lo*vec2(1.,1.15)))+vec3(.07,.11,.13)*exp(-dot(lo,lo)/.035);
    float bo=min(tr-q.y,(q.y-du)*1.7); e*=mix(.25,1.,smoothstep(0.,.20,bo)); trongMat=smoothstep(0.,.05,bo); c=mix(c,e,trongMat); }
  return c; }
void main(){ vec2 p=vP; float yf=cot(p.x).x, px=abs(dFdx(p.x)); loD=max(0.,log2(109.7*px/uE.z)-.25); loT=max(0.,log2(192.*px/uE.z)); vec3 c=nuoc(p,yf);
  if(uD>.004){ float k=clamp(p.y/uB.y,0.,1.); vec3 t=mix(vec3(.017,.074,.103),vec3(.009,.030,.042),k)*mix(1.,.66,uG); c=mix(c,t,uD); if(uP.z>.004){ vec2 g=den(p); vec3 v=vec3(p-uP.xy,uP.w); float xa=length(v), cs=dot(v/xa,huong()), vq=length((p-uE.xy+vec2(-uE.z*1.1,uB.y*.13))/(uE.z*vec2(5.7,2.5))), roi=smoothstep(.85,.95,cs)*exp(-pow(vq,2.6))*1.12, bui=.86+.28*fb(p/uB.y*vec2(2.4,3.)+vec2(uT*.12,-uT*.05));
      if(roi>.004) c+=da(p)*roi*uP.z*uG*vec3(.98,1.,.99); c+=vec3(.455,.640,.695)*g.x*bui*mix(1.,mix(.42,.10,trongMat),min(1.,roi)*uG)+vec3(.62,.80,.84)*g.y; } }
  float day=uB.y-p.y; c+=vec3(.06,.26,.32)*smoothstep(2.2,.4,day)*(1.-uD*.88)*(1.-uSg*.5); c+=vec3(.16,.30,.33)*smoothstep(1.6,.2,p.y-yf)*(1.-uD*.55); c+=(hs(p*2.+fract(uT))-.5)/200.; o=vec4(c,1.); }`;
  /* mặt trên của khối nước: hơi trong, có gờ sáng và vệt bọt trắng khi nước động */
  const FS_TREN = CHUNG + `in vec2 vP; in float vK; out vec4 o; uniform float uNen;
void main(){ vec4 h=cot(vP.x); float cao=clamp(-h.x/(34.*uB.w),-1.,1.4), k=vK, s=vP.x/uB.w, sg=smoothstep(.40,.82,n1((s+k*30.)/92.+uT*.05)*.6+n1((s-k*16.)/37.-uT*.07+5.)*.4);
  vec3 c=mix(vec3(.118,.225,.278),vec3(.150,.292,.356),k); c+=vec3(.03,.13,.17)*sg*(.55+.45*k); c+=vec3(.010,.170,.235)*smoothstep(-.05,1.05,cao); c+=vec3(.05,.10,.11)*clamp(h.w*1.6,-.6,1.); c=mix(c,c*vec3(1.05,1.45,1.5)+vec3(.06,.12,.13),uNen*.8); c=mix(c,vec3(.76,.91,.955),uSg*.70);
  vec2 q=vec2(s/40.,k*1.55+s*.006)+vec2(uT*.30,-uT*.22); float v=n2(q)*.68+n2(q*mat2(1.7,.9,-.9,1.7)+5.3)*.32, w=fwidth(v)+.002, ag=clamp(h.z,0.,1.3), vien=(smoothstep(1.35*w,.15*w,abs(v-.56))+.5*smoothstep(1.2*w,.15*w,abs(v-.70)))*smoothstep(.34,.12,w), dut=smoothstep(.26,.52,n2(vec2(s/15.,k*2.6+uT*.5)));
  float bot=vien*dut*smoothstep(.12,.70,ag)*.70+smoothstep(.84,.97,n2(vec2(s/3.1,k*7.)+uT*.8))*smoothstep(.55,1.2,ag)*.55;
  if(uD>.004){ vec3 t=mix(vec3(.115,.135,.140),vec3(.150,.165,.170),k); c=mix(c,mix(t,t*1.25,uNen),uD*.94); vec2 g=den(vec2(vP.x,1.)); c+=vec3(.27,.46,.52)*(g.x*1.15+g.y*.8)*(.55+.45*n1(s/16.+uT)); }
  c+=vec3(.80,.92,.95)*bot*(1.-uD*.8); float a=mix(.93,.78,k)*mix(1.,.86,uNen); a=mix(a,.95,uD); c+=vec3(.12,.20,.23)*smoothstep(.93,1.,k)*(1.-uD*.6); a=max(a,bot); o=vec4(clamp(c,0.,1.)*a,a); }`;
  const VS_CA = CHUNG + `layout(location=0) in vec3 aP; layout(location=1) in float aK; layout(location=2) in vec2 aT;
uniform vec4 uS[33]; uniform vec4 uQ; uniform vec4 uF; uniform float uG2; out vec3 vX, vY, vZ, vO, vW; out vec2 vT; flat out int vK;   /* uQ dài, xoay quanh thân ở đầu và đuôi, hướng; uF vẫy hai vây ngực, tâm x, quay ngang; uG2 bên trái hay bên phải */
void main(){ vec3 p=aP/28000.; int k=int(aK+.5); vec3 ex=vec3(1.,0.,0.), ey=vec3(0.,1.,0.), ez=vec3(0.,0.,1.);
  if(k==2){ vec3 J=vec3(.252,-.058,.070), A=vec3(.501,-.581,.641); float w=smoothstep(-.02,.30,dot(p-J,A)/.19), g=(uG2>0.?uF.x:uF.y)*w, c=cos(g), s=sin(g); p-=J; p.yz=vec2(p.y*c-p.z*s,p.y*s+p.z*c); p+=J; ey=vec3(0.,c,s); ez=vec3(0.,-s,c); }
  p.z*=uG2; ey.z*=uG2; ez.z*=uG2;
  float u=clamp(p.x,0.,1.), f=u*32., i=min(floor(f),31.), t=f-i; vec4 a=uS[int(i)], b=uS[int(i)+1]; vec2 m=mix(a.xy,b.xy,t), T=normalize(mix(a.zw,b.zw,t)), N=vec2(-T.y,T.x); m-=T*(p.x-u)*uQ.x;
  float g=mix(uQ.y,uQ.z,u), c=cos(g), s=sin(g), cy=cos(uF.w), sy=sin(uF.w); vec2 yz=vec2(p.y*c-p.z*s,p.y*s+p.z*c)*uQ.x; vec3 P=vec3(m+N*yz.x,yz.y);
#define XOAY(n) { vec2 q=vec2(n.y*c-n.z*s,n.y*s+n.z*c); vec3 W=vec3(-T*n.x+N*q.x,q.y); n=vec3((W.x*cy+W.z*sy)*(uQ.w<0.?-1.:1.),W.y,-W.x*sy+W.z*cy); }
  XOAY(ex) XOAY(ey) XOAY(ez)
  P=vec3(uF.z+(P.x-uF.z)*cy+P.z*sy,P.y,-(P.x-uF.z)*sy+P.z*cy); float pc=1./(1.-P.z/1500.); P.x=uF.z+(P.x-uF.z)*pc; if(uQ.w<0.) P.x=uB.x-P.x; vec2 q=vec2(P.x,-P.y); vX=ex; vY=ey; vZ=ez; vO=p; vT=aT; vK=k; vW=vec3(q,P.z); vec4 o=dat(q); o.z=-P.z/2000.; gl_Position=o; }`;
  const FS_CA = CHUNG + `in vec3 vX, vY, vZ, vO, vW; in vec2 vT; flat in int vK; out vec4 o; uniform float uNen; uniform sampler2D uMau, uPhap, uNham;
vec3 moi(vec3 r){ vec3 c=mix(vec3(.010,.022,.030),vec3(.085,.125,.150),smoothstep(-.35,.85,r.y)); c+=vec3(1.,1.02,1.03)*2.7*smoothstep(.80,.96,r.y)*smoothstep(-.75,-.1,r.z); c+=vec3(.75,.85,.92)*.55*smoothstep(.62,.93,dot(r,normalize(vec3(-.55,.42,.72)))); c+=vec3(.03,.20,.28)*smoothstep(-.25,-.95,r.y); return c; }
void main(){ float x=vW.x, y=vW.y; vec4 h=cot(x); bool chim=y>h.x&&x>0.&&x<uB.x; if(chim){ float r=uB.z, d=min(x,uB.x-x), g=d<r?r-sqrt(max(0.,r*r-(r-d)*(r-d))):0.; if(y>uB.y-g-.5) discard; } else if(y>max(h.x,0.)&&(x<=0.||x>=uB.x)&&y>0.) discard;
  vec3 V=vec3(0.,0.,1.), t=texture(uPhap,vT).xyz*2.-1., N0=normalize(vX*t.x+vY*t.z+vZ*t.y), N=N0, al=texture(uMau,vT,-.5).rgb, ng=texture(uNham,vT).rgb; float u=vO.x, trang=smoothstep(.12,.45,al.g), bong_, khe=ng.b*ng.b;
  /* da căng và mịn, đen sâu, phủ một lớp nước mỏng: mặt chỉ gợn rất thoải, có hạt li ti để vệt sáng không trơn như nhựa */
  float vg=vO.y*sign(vO.z+.0001)+vO.z; vec2 m=vec2(vO.x,vg); float g1=fb(m*vec2(9.,13.)+uT*.12), g2=fb(m*vec2(8.,15.)+17.), min_=fb(m*vec2(150.,190.)), kho=clamp((h.x-y)/(uB.w*230.),0.,1.); N=normalize(N+vX*(g1-.47)*.07+vY*(g2-.47)*.09);
  mat2 xo=mat2(.80,.60,-.60,.80); vec2 li=vec2(n2(xo*m*430.+3.),n2(xo*m*390.+51.))-.5; float vay=vK==2?.34:vK==0?1.:.62; float hatN=(hatDa(m*95.)+hatDa(m*150.+7.)*.7)*smoothstep(.44,.66,fb(m*11.+vec2(uT*.10,9.)))*mix(1.,.45,kho); if(vK==2) hatN=0.;
  al*=mix(.52,1.,smoothstep(.02,.10,al.g));
  float nv=clamp(dot(N0,V),0.,1.), fr=pow(1.-nv,4.); vec3 Ls=normalize(vec3(-.38,.80,.52)), R=reflect(-V,N); float dl=max(0.,dot(N0,Ls)), dw=pow(clamp((dot(N0,Ls)+mix(.10,.38,trang))/mix(1.10,1.38,trang),0.,1.),1.2), troi=smoothstep(-.35,.95,N.y);
  bong_=1.-.80*smoothstep(.021,.012,length(vec3(u-.139,vO.y-.009,abs(vO.z)-.0825)));
  vec3 c; float bong=mix(1.,.45,trang)*bong_*(.35+.65*khe);
  if(chim){ /* phần chìm: nhuộm màu nước, lung linh theo ánh nắng xuyên xuống */
    float sau=clamp((y-h.x)/(uB.y-h.x),0.,1.), ca=smoothstep(.55,.95,1.-abs(2.*fb(vec2(x/17.+uT*.5,y/12.-uT*.4)/uB.w)-1.)); vec3 lit=al*(.42+1.15*dl+.30*troi)+vec3(.05,.10,.11)*fr+al*ca*.55*(1.-sau); lit=pow(clamp(lit,0.,1.),vec3(.4545)); vec3 w=nuoc(vec2(x,y),h.x); c=mix(mix(w*.46,w*vec3(.22,.36,.44),uSg),mix(vec3(.40,.80,.86),vec3(.88,.97,.99),uSg),clamp(lit.g*.92,0.,1.)); c=mix(c,w,.22+.34*sau); c=mix(c,vec3(.006,.026,.036),uD*.94); c+=vec3(.10,.26,.30)*smoothstep(3.,0.,y-h.x)*(1.-uD); }
  else { vec3 nang=vec3(1.,.975,.93)*1.30*dw, tr=mix(vec3(.120,.165,.180),vec3(.30,.35,.39),troi); c=al*(nang+tr)*mix(.45,1.,khe);
    /* ánh trời dịu trên sống lưng rồi tắt nhanh xuống sườn; quanh chỗ hắt nắng là những đốm lấp lánh rất nhỏ */
    float tr_=clamp(dot(N,normalize(vec3(-.16,.90,.40))),0.,1.), dai=pow(tr_,4.)*(.50+1.0*g1)*(.66+.70*min_)*vay; c+=mix(vec3(.50,.55,.58),vec3(.62,.72,.80),uNen)*dai*.128*bong; c+=vec3(.55,.66,.74)*fr*(.07+.24*smoothstep(-.2,.9,N.y))*bong*(.75+.5*min_)*mix(.7,1.,vay);
    vec3 H=normalize(Ls+V); float nh=max(0.,dot(N,H)), nl=max(0.,dot(normalize(N+vX*li.x*.42+vY*li.y*.42),H)); c+=vec3(1.,.985,.95)*(pow(nh,36.)*.060*(.5+min_)+pow(nl,620.)*.95*smoothstep(.40,.62,g2)*smoothstep(.40,.62,fb(m*31.+5.)))*bong;
    c+=vec3(.86,.94,1.)*hatN*(.05+.62*pow(tr_,1.6))*mix(1.,.30,trang); c+=vec3(.05,.10,.13)*pow(1.-nv,3.)*(.60-uNen*.40); c+=vec3(.012,.075,.10)*smoothstep(60.*uB.w,0.,h.x-y)*(.35+.65*max(0.,-N0.y)); c=max(vec3(0.),c-.0016)/(1.+c*.34); c=pow(clamp(c*1.03,0.,1.),vec3(.4545)); }
  o=vec4(c,1.); }`;
  const VS_NHO = CHUNG + `layout(location=0) in vec3 aP; layout(location=1) in vec4 iA; layout(location=2) in vec4 iB; out vec3 vN; out vec4 vQ; out vec2 vX; void main(){ vec3 p=aP; float l=1.-aP.x; p.z+=sin(iB.z-l*2.1)*.085*l*l; float cy=cos(iB.x), sy=sin(iB.x); vec3 q=vec3(p.x*cy+p.z*sy,p.y,-p.x*sy+p.z*cy); float cp=cos(iB.y), sp=sin(iB.y); q.xy=vec2(q.x*cp-q.y*sp,q.x*sp+q.y*cp); vec2 w=iA.xy+vec2(q.x,-q.y)*iA.w; vN=vec3(aP.x*.25,aP.y*2.6,aP.z*4.2); vN=vec3(vN.x*cy+vN.z*sy,vN.y,-vN.x*sy+vN.z*cy); vQ=vec4(iA.z,iB.w,aP.xy); vX=w; gl_Position=dat(w); }`;
  const FS_NHO = CHUNG + `in vec3 vN; in vec4 vQ; in vec2 vX; out vec4 o; uniform float uLui; void main(){ float yf=cot(vX.x).x; if(vX.y<yf+1.5) discard; vec3 N=normalize(vN+vec3(0.,0.,.001)); if(N.z<0.) N.z=-N.z; vec3 w=nuoc(vX,yf); float t=.5+.5*N.y; vec3 c=mix(mix(vec3(.022,.150,.200),vec3(.300,.560,.665),uSg),mix(vec3(.150,.400,.450),vec3(.470,.715,.795),uSg),t*t*.75); c*=.86+.22*smoothstep(-.4,.3,vQ.z)*n1(vQ.z*9.); c=mix(c,w,.10+.42*vQ.x);
  if(uD>.004){ vec3 k=vec3(.004,.012,.016); if(uP.z>.004){ vec3 v=vec3(vX-uP.xy,uP.w*(.15+vQ.x*.9)); float xa=length(v); vec3 L=vec3(-v.x,v.y,v.z)/xa; float cs=dot(v/xa,huong()), I=smoothstep(.70,.93,cs)/(1.+pow(xa/(uB.y*.85),2.)); I+=exp(-xa/(uB.y*.33))*.9; float df=max(0.,dot(N,normalize(L+vec3(0.,.25,.15)))); k+=vec3(.62,.90,.94)*I*uP.z*(.03+1.5*df*df*smoothstep(.62,.80,vQ.w)); } c=mix(c,k,uD); } if(vX.x>uB.x-1.) discard; o=vec4(c,1.)*mix(.95,.80,vQ.x)*uLui; }`;
  /* giọt nước, bọt khí, hạt lơ lửng: mỗi hạt một ô vuông, tô thành khối thuỷ tinh. loai 0 giọt, 1 bọt khí, 2 hạt */
  const VS_HAT = CHUNG + `layout(location=0) in vec2 a; layout(location=1) in vec4 iA; layout(location=2) in vec4 iB; out vec2 vX, vP; out vec3 vB; void main(){ vec2 t=vec2(cos(iB.x),sin(iB.x)); vec2 p=iA.xy+t*a.x*iA.z+vec2(-t.y,t.x)*a.y*iA.w; vX=a; vP=p; vB=iB.yzw; gl_Position=dat(p); }`;
  const FS_HAT = CHUNG + `in vec2 vX, vP; in vec3 vB; out vec4 o; uniform float uNen;
void main(){ float g=atan(vX.y,vX.x), sd=vB.y*40.; if(vB.z>1.5){ float r=length(vX); float a=smoothstep(1.,.35,r)*vB.x; vec3 c=vB.y>.45?vec3(.62,.90,.96):vec3(.02,.12,.17); if(uD>.004){ vec2 l=den(vP); c=mix(c,vB.y>.45?vec3(.75,.95,1.)*min(1.3,.05+(l.x+l.y)*2.2):vec3(.0),uD); } o=vec4(c*a,a); return; }
  if(vB.z>.5){ float r=length(vX); if(r>1.) discard; if(vP.y<cot(vP.x).x-1.) discard; float z=sqrt(1.-r*r), rim=smoothstep(.55,.98,r); float sg=exp(-dot(vX-vec2(-.35,-.42),vX-vec2(-.35,-.42))*9.); vec3 w=nuoc(vP,cot(vP.x).x); vec3 c=w*mix(.55+.25*z,.82+.14*z,uSg)+vec3(.35,.62,.68)*(rim*.45*smoothstep(-.2,.8,-vX.y)+sg*.9); if(uD>.004){ vec2 l=den(vP); float I=min(1.,l.x+l.y); vec3 k=vec3(.006,.018,.024)+vec3(.55,.80,.86)*I*(rim*.55+sg*1.3); c=mix(c,k,uD); } float a=(.55+.40*rim)*vB.x*smoothstep(1.,.90,r); o=vec4(c*a,a); return; }
  float r=length(vX)*(1.+.13*sin(g*2.+sd)+.10*sin(g*3.-sd*1.7)+.05*sin(g*5.+sd*3.)); float w=fwidth(r)+.01; float a=1.-smoothstep(1.-w*1.4,1.,r); if(a<.01) discard; float z=sqrt(max(0.,1.-r*r)); vec3 n=vec3(vX.x*.9,-vX.y*.9,z);
  float hi=smoothstep(.80,.97,dot(normalize(n+vec3(0.,0.,.15)),normalize(vec3(-.45,.62,.64)))), day=smoothstep(.15,.95,-n.y)*(1.-z*.6); vec3 c=mix(vec3(.140,.270,.335),vec3(.235,.420,.500),.5+.5*n.y+ (n2(vX*1.7+sd)-.5)*.9); c+=vec3(.16,.42,.48)*day+vec3(.62,.80,.84)*hi*(.45+.55*fract(sd)); c=mix(c,c*vec3(.95,1.28,1.34)+vec3(.02,.08,.10),uNen*.7); c=mix(c,vec3(.62,.84,.91),uSg*.46);
  if(vP.x>0.&&vP.x<uB.x&&vP.y>cot(vP.x).x&&vP.y<uB.y){ vec3 q=nuoc(vP+vec2(n.x,-n.y)*18.,cot(vP.x).x); c=q*(.62+.55*smoothstep(-.6,.8,-n.y))+vec3(.45,.62,.66)*hi*.8; } a*=vB.x*mix(.90,.72,z); o=vec4(clamp(c,0.,1.)*a,a); }`;

  /* ------------------------------------------------------------------ âm thanh: các lớp tiếng dựng theo mẫu, không dùng tệp thu sẵn */
  const nhac = (c, ra) => {
    const nh = c.createBuffer(1, c.sampleRate * 3, c.sampleRate), d = nh.getChannelData(0); for (let i = 0; i < d.length; i++) d[i] = rnd() * 2 - 1;
    const g = (v, t) => { const x = c.createGain(); x.gain.setValueAtTime(v, t); return x; }, loc = (k, f, q = .7) => { const b = c.createBiquadFilter(); b.type = k; b.frequency.value = f; b.Q.value = q; return b; }, noiD = (...a) => { for (let i = 1; i < a.length; i++) a[i - 1].connect(a[i]); };
    const bao = (p, t, v, len, tat) => { p.setValueAtTime(.0001, t); p.exponentialRampToValueAtTime(v, t + len); p.setTargetAtTime(0, t + len, tat / 3.4); };   // tắt dần chậm, có đuôi ngân
    const K = {
      bong(t, f0, f1, v = .2, len = .09) { const o = c.createOscillator(), a = g(0, t); o.frequency.setValueAtTime(f0, t); o.frequency.exponentialRampToValueAtTime(f1, t + len * .8); bao(a.gain, t, v, .008, len); noiD(o, a, ra); o.start(t); o.stop(t + len * 2.6); },   // bong bóng: tiếng hút lên
      xi(t, v, len, tat, thap = 900, caoF = 9000, tu = thap) { const s = c.createBufferSource(), a = g(0, t), h = loc('highpass', tu), l = loc('lowpass', caoF); s.buffer = nh; s.loop = true; if (tu !== thap) h.frequency.exponentialRampToValueAtTime(thap, t + len + tat * .5); bao(a.gain, t, v, len, tat); noiD(s, h, l, a, ra); s.start(t, rnd() * 2); s.stop(t + len + tat * 1.9); },   // nước xì, nước toé
      dai(t, v, f0, f1, q, len, tat) { const s = c.createBufferSource(), a = g(0, t), b = loc('bandpass', f0, q); s.buffer = nh; s.loop = true; b.frequency.setValueAtTime(f0, t); b.frequency.exponentialRampToValueAtTime(f1, t + len + tat * .8); bao(a.gain, t, v, len, tat); noiD(s, b, a, ra); s.start(t, rnd() * 2); s.stop(t + len + tat * 1.9); },   // luồng nước lướt qua
      nen(t, f0, f1, v, tat) { const o = c.createOscillator(), a = g(0, t); o.frequency.setValueAtTime(f0, t); o.frequency.exponentialRampToValueAtTime(f1, t + tat * .45); bao(a.gain, t, v, .012, tat); noiD(o, a, ra); o.start(t); o.stop(t + tat * 1.9); },   // tiếng dội trầm
      go(t) { const s = c.createBufferSource(), a = g(0, t), b = loc('bandpass', 3000 + rnd() * 900, .8); s.buffer = nh; bao(a.gain, t, .30, .002, .022); noiD(s, b, a, ra); s.start(t, rnd() * 2, .06); K.nen(t, 190, 120, .06, .04); },   // gõ phím
      u(t, len) { const a = g(0, t); a.gain.linearRampToValueAtTime(1, t + .40); a.gain.setValueAtTime(1, t + len - .2); a.gain.linearRampToValueAtTime(.0001, t + len + .7); a.connect(ra); [[35, .30], [47, .11], [79, .06], [121, .045], [168, .03]].forEach(([f, v]) => { const o = c.createOscillator(), b = g(v, t); o.frequency.value = f; o.detune.value = rnd() * 6; noiD(o, b, a); o.start(t); o.stop(t + len + .8); }); [[210, 1.1, .30], [470, 2.2, .20]].forEach(([f, q, v]) => { const s = c.createBufferSource(), b = g(v, t), l = loc('bandpass', f, q); s.buffer = nh; s.loop = true; noiD(s, l, b, a); s.start(t, rnd() * 2); s.stop(t + len + .8); }); for (let q = .1; q < len - .2; q += .13 + rnd() * .22) K.bong(t + q, 420 + rnd() * 420, 760 + rnd() * 700, .06 + rnd() * .07, .10 + rnd() * .06); },   // ù trầm dưới đáy, lẫn tiếng bọt vọng
      keu(t) { const o = c.createOscillator(), o2 = c.createOscillator(), rung = c.createOscillator(), rg = g(.5, t), a = g(0, t), am = g(.55, t), b = loc('lowpass', 2100, 1); o.type = 'sawtooth'; o2.type = 'sine'; o.frequency.setValueAtTime(600, t); o.frequency.linearRampToValueAtTime(665, t + .16); o.frequency.linearRampToValueAtTime(615, t + .42); o2.frequency.setValueAtTime(1210, t); o2.frequency.linearRampToValueAtTime(1300, t + .4); rung.frequency.value = 62; noiD(rung, rg, am.gain); bao(a.gain, t, .19, .06, .42); noiD(o, b, am, a, ra); const b2 = g(.35, t); noiD(o2, b2, am); [o, o2, rung].forEach(x => { x.start(t); x.stop(t + .6); }); [[.40, 330, 118, .34], [.60, 380, 175, .26]].forEach(([q, f, e, v]) => { const w = c.createOscillator(), z = g(0, t); w.type = 'triangle'; w.frequency.setValueAtTime(f, t + q); w.frequency.exponentialRampToValueAtTime(e, t + q + .17); bao(z.gain, t + q, v, .03, .20); noiD(w, z, ra); w.start(t + q); w.stop(t + q + .3); }); },   // tiếng kêu khi mắt mở
      gui(t) { K.go(t); K.dai(t + .02, 4.2, 560, 240, .8, .10, .85); K.nen(t + .03, 210, 44, .55, .70); K.nen(t + .03, 480, 170, .50, .60); K.xi(t + .02, .07, .02, .22, 700, 5000); },
      trao(t) { K.xi(t, .11, .10, .55, 1400, 8500); K.dai(t, .40, 300, 700, 1.1, .16, .45); },   // ngoi lên khỏi vùng tối
      vot(t, k) { K.dai(t - .16, .6 * k, 170, 760, 1.3, .20, .22); K.xi(t, .32 * k, .03, 3.4, 1300, 8500); K.nen(t, 150, 42, .75 * k, .95); K.nen(t + .30, 130, 44, .42 * k, .75); K.dai(t + .10, .9 * k, 260, 330, .9, .45, 1.6); K.dai(t + .50, 3.0 * k, 210, 430, 1.1, .60, 2.1); },
      lao(t, k) { K.xi(t, .36 * k, .025, 2.5, 900, 10000); K.nen(t, 170, 40, .85 * k, 1.05); K.dai(t + .05, .55 * k, 400, 170, .8, .06, 1.2); K.nen(t + .62, 150, 44, .52 * k, .75); K.xi(t + .62, .22 * k, .03, 1.2, 1100, 9500); },
      nho(t) { [[0, 820, 1640], [.31, 900, 1700], [.62, 1000, 2060], [.98, 1050, 2150]].forEach(([q, a, b]) => K.bong(t + q + rnd() * .05, a, b, .26 + rnd() * .08, .13)); }
    }; return K;
  };
  const tieng = (() => {
    let c = null, ra = null, K = null, on = true; try { on = localStorage.getItem('seaSound') !== '0'; } catch (e) { } const nut = new Set();
    const mo = () => { if (!on) return; if (!c) { const A = window.AudioContext || window.webkitAudioContext; if (!A) return; try { c = new A(); } catch (e) { return; } ra = c.createGain(); ra.gain.value = .46; const n = c.createDynamicsCompressor(); n.threshold.value = -13; n.ratio.value = 7; n.attack.value = .004; n.release.value = .2; ra.connect(n); n.connect(c.destination); K = nhac(c, ra); } if (c.state !== 'running') c.resume().catch(() => { }); };
    return { mo, nut, get on() { return on; }, dat(v) { on = v; try { localStorage.setItem('seaSound', v ? '1' : '0'); } catch (e) { } if (v) mo(); if (c) ra.gain.setTargetAtTime(v ? .46 : 0, c.currentTime, .06); nut.forEach(f => f()); }, keu(ten, tre, ...a) { if (on && K && c.state === 'running' && document.visibilityState === 'visible') K[ten](c.currentTime + .005 + (tre || 0), ...a); }, im() { if (c) ra.gain.setTargetAtTime(0, c.currentTime, .12); }, lai() { if (c && on) ra.gain.setTargetAtTime(.46, c.currentTime, .12); } };
  })();

  /* ------------------------------------------------------------------ cảnh */
  let NHO = null, dien = 0;   // dien: tới mốc này ô kia đang diễn cảnh gửi câu hỏi, ô này không cho cá nhảy theo
  async function dung(E, form, reduce, vi) {
    await yen();
    const cv = document.createElement('canvas'), gl = cv.getContext('webgl2', { alpha: true, antialias: true, depth: true, premultipliedAlpha: true, powerPreference: 'high-performance' }); if (!gl || !gl.getExtension) return null; cv.className = 'season-gl'; cv.setAttribute('aria-hidden', 'true');
    NHO = NHO || dungNho(); let CA = null;
    const panel = form.closest('.chat-panel'), DX = 4, MAXD = 2400, MAXB = 90, HAT = 80; let P = null, ok = false, w = 0, h = 0, S = 0, T = 0, sw = 0, sh = 0, dpr = 1, U = 1, n = 0, H = null, V = null, A = null, B = null, bang = null, L = 200, cao = 100, ds = 0, wCu = 0;
    const drop = [], bub = [], fish = [], ptr = { on: false, x: 0, y: 0, vx: 0, vy: 0, lx: 0, ly: 0, lt: 0, cham: false, truoc: null }; let age = 0, wait = 1.5, nghi = 0, ca = null, sau = null, sang = 0, bongT = 0, xiT = 0, go = 0, tap = null, t0 = 0;

    // dịch cả năm chương trình một lượt, máy tự làm ở luồng khác; hỏi kết quả sau, hỏi ngay thì trang phải đứng chờ
    const batDich = () => [[VS_MAT, FS_TRUOC], [VS_MAT, FS_TREN], [VS_CA, FS_CA], [VS_NHO, FS_NHO], [VS_HAT, FS_HAT]].map(c => { const p = gl.createProgram(), sh = c.map((s, i) => { const o = gl.createShader(i ? gl.FRAGMENT_SHADER : gl.VERTEX_SHADER); gl.shaderSource(o, s); gl.compileShader(o); gl.attachShader(p, o); return o; }); gl.linkProgram(p); return { p, sh }; });
    const cungLuc = gl.getExtension('KHR_parallel_shader_compile'), dich = batDich();
    function chuongTrinh({ p, sh }) { const q = { p, u: {} }; if (!gl.getProgramParameter(p, gl.LINK_STATUS)) { if (!gl.isContextLost()) console.error('ocean', sh.map(o => gl.getShaderInfoLog(o)).join(' '), gl.getProgramInfoLog(p)); return null; } for (let i = 0, m = gl.getProgramParameter(p, gl.ACTIVE_UNIFORMS); i < m; i++) { const a = gl.getActiveUniform(p, i), t = a.name.replace('[0]', ''); q.u[t] = gl.getUniformLocation(p, a.name); } return q; }
    const dem = (d, k = gl.ARRAY_BUFFER, u = gl.STATIC_DRAW) => { const b = gl.createBuffer(); gl.bindBuffer(k, b); gl.bufferData(k, d, u); return b; };
    const nap = (b, list, buoc, chia = 0) => { gl.bindBuffer(gl.ARRAY_BUFFER, b); for (const [i, s, o] of list) { gl.enableVertexAttribArray(i); gl.vertexAttribPointer(i, s, gl.FLOAT, false, buoc * 4, o * 4); gl.vertexAttribDivisor(i, chia); } };
    function khoi(san) {
      const [mat, tren, than, nho, hatN] = (san || batDich()).map(chuongTrinh); P = { mat, tren, ca: than, nho, hat: hatN }; if (!P.mat || !P.tren || !P.ca || !P.nho || !P.hat) { ok = false; return false; }
      P.vMat = gl.createVertexArray(); P.bMat = gl.createBuffer(); gl.bindVertexArray(P.vMat); nap(P.bMat, [[0, 2, 0]], 2);
      P.vNho = gl.createVertexArray(); gl.bindVertexArray(P.vNho); nap(dem(NHO.D), [[0, 3, 0]], 3); dem(NHO.I, gl.ELEMENT_ARRAY_BUFFER); P.dNho = new Float32Array(60 * 8); P.bNho = dem(P.dNho, gl.ARRAY_BUFFER, gl.DYNAMIC_DRAW); nap(P.bNho, [[1, 4, 0], [2, 4, 4]], 8, 1);
      P.vHat = gl.createVertexArray(); gl.bindVertexArray(P.vHat); nap(dem(new Float32Array([-1, -1, 1, -1, -1, 1, 1, 1])), [[0, 2, 0]], 2); P.dHat = new Float32Array((MAXD + MAXB + HAT) * 8); P.bHat = dem(P.dHat, gl.ARRAY_BUFFER, gl.DYNAMIC_DRAW); nap(P.bHat, [[1, 4, 0], [2, 4, 4]], 8, 1); gl.bindVertexArray(null);
      P.tex = gl.createTexture(); gl.bindTexture(gl.TEXTURE_2D, P.tex); for (const k of [gl.TEXTURE_MIN_FILTER, gl.TEXTURE_MAG_FILTER]) gl.texParameteri(gl.TEXTURE_2D, k, gl.NEAREST); for (const k of [gl.TEXTURE_WRAP_S, gl.TEXTURE_WRAP_T]) gl.texParameteri(gl.TEXTURE_2D, k, gl.CLAMP_TO_EDGE); gl.enable(gl.BLEND); gl.blendFunc(gl.ONE, gl.ONE_MINUS_SRC_ALPHA); P.anh = [0, 1, 2, 3, 4, 5].map(() => { const x = gl.createTexture(); gl.bindTexture(gl.TEXTURE_2D, x); gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA8, 1, 1, 0, gl.RGBA, gl.UNSIGNED_BYTE, new Uint8Array([128, 128, 128, 255])); return x; }); CA = null; napCa(P); return ok = true;
    }
    async function napCa(p) {   // khối cá và ảnh da tải xong mới cho cá xuất hiện; mỗi ảnh nạp ở một khung hình riêng để không khựng
      let k; try { k = await taiCa(); } catch (e) { return; } const cho = () => yen(24), aniso = gl.getExtension('EXT_texture_filter_anisotropic');
      await cho(); for (let i = 0; i < 6; i++) { if (P !== p || gl.isContextLost()) return; gl.bindTexture(gl.TEXTURE_2D, p.anh[i]); gl.pixelStorei(gl.UNPACK_FLIP_Y_WEBGL, true); gl.pixelStorei(gl.UNPACK_COLORSPACE_CONVERSION_WEBGL, gl.NONE); gl.texImage2D(gl.TEXTURE_2D, 0, i === 0 ? gl.SRGB8_ALPHA8 : gl.RGBA8, gl.RGBA, gl.UNSIGNED_BYTE, k.anh[i]); gl.pixelStorei(gl.UNPACK_FLIP_Y_WEBGL, false); gl.generateMipmap(gl.TEXTURE_2D); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR_MIPMAP_LINEAR); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, i === 2 ? gl.MIRRORED_REPEAT : gl.CLAMP_TO_EDGE); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, i === 2 ? gl.MIRRORED_REPEAT : gl.CLAMP_TO_EDGE); if (aniso && i < 2) gl.texParameteri(gl.TEXTURE_2D, aniso.TEXTURE_MAX_ANISOTROPY_EXT, 4); await cho(); }
      if (P !== p || gl.isContextLost()) return; p.vCa = gl.createVertexArray(); gl.bindVertexArray(p.vCa); dem(k.D); gl.enableVertexAttribArray(0); gl.vertexAttribPointer(0, 3, gl.SHORT, false, 12, 0); gl.enableVertexAttribArray(1); gl.vertexAttribPointer(1, 1, gl.UNSIGNED_SHORT, false, 12, 6); gl.enableVertexAttribArray(2); gl.vertexAttribPointer(2, 2, gl.UNSIGNED_SHORT, true, 12, 8); dem(k.I, gl.ELEMENT_ARRAY_BUFFER); gl.bindVertexArray(null); CA = k;
    }
    cv.addEventListener('webglcontextlost', e => { e.preventDefault(); ok = false; }); cv.addEventListener('webglcontextrestored', () => { if (khoi()) { ds = 0; resize(); } });

    const hat = Array.from({ length: HAT }, () => ({ x: rnd(), y: rnd(), r: .55 + rnd() * .95, p: rnd() * TAU, s: rnd(), v: .4 + rnd() }));
    function resize() {
      const W = form.offsetWidth, HH = form.offsetHeight; if (!W || !HH) return; const f = form.getBoundingClientRect(), tl = f.width / W || 1; let trai = Math.min(f.left, innerWidth - f.right) / tl; dpr = Math.min(devicePixelRatio || 1, 2); w = W; h = HH; U = clamp(w / 640, .56, 1.12);
      if (panel) { const p = panel.getBoundingClientRect(), hd = panel.querySelector('header'); S = 14; T = Math.round(clamp((f.top - p.top) / tl - (hd ? hd.offsetHeight : 60) - 6, 120, 330)); sh = h + T + 40; } else { S = Math.round(clamp(trai, 12, 150)); T = Math.round(w * .62 + 40); sh = h + T + Math.round(150 * Math.max(.7, U)); }
      sw = w + S * 2; L = clamp(w * .585, 190, 400); if (parent !== window) { T = Math.round(clamp(f.top / tl - 4, 110, T)); sh = h + T + Math.round(150 * Math.max(.7, U)); L = Math.min(L, T * 1.3); } cao = Math.min(w * .41, T - L * .31 - 8);
      const pw = Math.round(sw * dpr), ph = Math.round(sh * dpr); if (cv.width !== pw || cv.height !== ph) { cv.width = pw; cv.height = ph; } Object.assign(cv.style, { width: sw + 'px', height: sh + 'px', left: -S + 'px', top: -T + 'px' }); gl.viewport(0, 0, pw, ph);
      const m = Math.ceil(w / DX); if (m !== n || !ds || w !== wCu) { n = m; wCu = w; H = new Float32Array(n + 1); V = new Float32Array(n + 1); A = new Float32Array(n + 1); B = new Float32Array((n + 1) * 4); const xs = [], cung = 14; for (let i = 0; i <= cung; i++) xs.push(22 * (1 - Math.cos(i / cung * Math.PI / 2))); for (let x = 24; x < w - 22; x += DX) xs.push(x); for (let i = cung; i >= 0; i--) xs.push(w - 22 * (1 - Math.cos(i / cung * Math.PI / 2))); const g = new Float32Array(xs.flatMap(x => [x, 0, x, 1])); gl.bindBuffer(gl.ARRAY_BUFFER, P.bMat); gl.bufferData(gl.ARRAY_BUFFER, g, gl.STATIC_DRAW); ds = xs.length * 2; gl.bindTexture(gl.TEXTURE_2D, P.tex); gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA32F, n + 1, 1, 0, gl.RGBA, gl.FLOAT, B); }
      const so = w < 460 ? 24 : 40; if (fish.length !== so) { fish.length = 0; for (let i = 0; i < so; i++) { const a = i * 2.39996 + rnd() * .5, r = Math.sqrt((i + .5) / so) * (.86 + rnd() * .28); fish.push({ x: w * .42 + Math.cos(a) * r * w * .2, y: h * .5 + Math.sin(a) * r * h * .3, z: rnd(), vx: 26, vy: 0, vz: 0, ox: Math.cos(a) * r, oy: Math.sin(a) * r, s: .70 + rnd() * .62, p: rnd() * TAU, yaw: 0, pit: 0, k: rnd() }); } }
      if (!age) { song(0, 0); }
    }

    /* ---------------- sóng */
    const day = (x, a, r) => { const i0 = Math.max(0, Math.floor((x - r * 2.4) / DX)), i1 = Math.min(n, Math.ceil((x + r * 2.4) / DX)); for (let i = i0; i <= i1; i++) { const d = (i * DX - x) / r; V[i] += a * Math.exp(-d * d); } };
    const ep = (x, cao_, r, m, nhanh, dt) => { for (let i = Math.max(0, Math.floor((x - r - m) / DX)), e = Math.min(n, Math.ceil((x + r + m) / DX)); i <= e; i++) { const q = 1 - soft(r, r + m, Math.abs(i * DX - x)), k = Math.min(1, nhanh * dt) * q; H[i] += (cao_ - H[i]) * k; V[i] *= 1 - q * Math.min(1, 9 * dt); } };   // đẩy nước thành gò hoặc hõm có đáy phẳng
    const dong = (x, a, r) => { for (let i = Math.max(0, Math.floor((x - r) / DX)), e = Math.min(n, Math.ceil((x + r) / DX)); i <= e; i++) A[i] = Math.min(1.3, A[i] + a * (1 - Math.abs(i * DX - x) / r)); }, mat = x => H ? B[clamp(Math.round(x / DX), 0, n) * 4] : 0;
    function song(dt, now) {
      const c = 176 / DX; let s = Math.min(7, Math.ceil(dt / .0075)); const e = s ? dt / s : 0;
      while (s-- > 0) { let vt = V[0]; for (let i = 0; i <= n; i++) { const a = H[i ? i - 1 : 0], b = H[i < n ? i + 1 : n], va = vt; vt = V[i]; V[i] += ((a + b - 2 * H[i]) * c * c - 4.2 * H[i] - .72 * V[i] + ((va + V[i < n ? i + 1 : n]) * .5 - V[i]) * 26) * e; } for (let i = 0; i <= n; i++) H[i] = clamp(H[i] + V[i] * e, -58 * U, 84 * U); }
      const td = Math.exp(-1.15 * dt); for (let i = 0; i <= n; i++) { const x = i * DX / U; A[i] *= td; const l = (Math.sin(x * .0125 + now * .9) * 2.6 + Math.sin(x * .031 - now * 1.25) * 1.5 + Math.sin(x * .0062 - now * .5) * 2) * U, x2 = x * 1.12 + 70, l2 = (Math.sin(x2 * .0118 - now * .75) * 4 + Math.sin(x2 * .026 + now * 1.0) * 2.4 + Math.sin(x2 * .0069 + now * .43) * 2.4) * U, j = i * 4; B[j] = -(l + H[i]); B[j + 1] = -(19 * U + l2 + H[clamp(i - 2, 0, n)] * .86); B[j + 2] = A[i]; B[j + 3] = (H[Math.min(n, i + 2)] - H[Math.max(0, i - 2)]) / (DX * 4); }
    }

    /* ---------------- hạt nước */
    const giot = (x, y, vx, vy, r, truoc) => { if (drop.length < MAXD) drop.push({ x, y, vx, vy, r, s: rnd(), t: 0, truoc }); };
    const toe = (x, y, k, manh, rong, lech = 0) => { for (let i = 0; i < k; i++) { const a = (rnd() + rnd() + rnd() - 1.5) / 1.5 * 1.32, v = manh * (.22 + .92 * Math.pow(rnd(), .62)) * (1 - Math.abs(a) * .22); giot(x + (rnd() + rnd() - 1) * rong * .62, y - rnd() * rnd() * 22 * U, Math.sin(a) * v + lech * (.3 + rnd()), -Math.cos(a) * v, (1.05 + 2.5 * Math.pow(rnd(), 2.1)) * mix(.72, 1, U), rnd() < .42); } };
    const suiBot = (x, y, k, r) => { for (let i = 0; i < k && bub.length < MAXB; i++) bub.push({ x: x + (rnd() - .5) * r, y: y + (rnd() - .5) * r * .7, r: (.9 + rnd() * rnd() * 3.4) * mix(.75, 1, U), v: 24 + rnd() * 46, p: rnd() * TAU, s: rnd() }); };

    /* ---------------- cá voi: thân nằm dọc theo đường nhảy, đầu đi trước, đuôi theo sau */
    const nut = new Float32Array(33 * 4), bangDai = new Float32Array(65);
    function phong(dir, x0, tre = 0) {
      const xa = x0 == null ? w * .19 : clamp(x0, L * .16, w * .32), xb = Math.min(w * .865, xa + Math.max(w * .6, L * .9)), rong = xb - xa; let s = 0, px = 0, py = 0; for (let i = 0; i <= 64; i++) { const t = i / 64, x = t * rong, y = 4 * cao * t * (1 - t); s += i ? Math.hypot(x - px, y - py) : 0; bangDai[i] = s; px = x; py = y; }
      const Tb = 1.98 * Math.pow(clamp(cao / 270, .5, 1.1), .3), dm = Math.hypot(rong, 4 * cao); ca = { t: -tre, dir, xa, xb, rong, dai: s, Tb, v: dm / Tb, c: rong / dm, s: 4 * cao / dm, te: (h + 26) / (dm / Tb) + .06, ra: 0, vao: 0, p: rnd() * TAU, dau: false, duoi: false };
    }
    const duong = (s, o) => { const c = ca; if (s <= 0) { o[0] = c.xa + c.c * s; o[1] = c.s * s; } else if (s >= c.dai) { const d = s - c.dai; o[0] = c.xb + c.c * d; o[1] = -c.s * d; } else { let a = 0, b = 64; while (b - a > 1) { const m = (a + b) >> 1; bangDai[m] <= s ? a = m : b = m; } const t = (a + (s - bangDai[a]) / (bangDai[b] - bangDai[a])) / 64; o[0] = c.xa + c.rong * t; o[1] = 4 * cao * t * (1 - t); } return o; }, tam = [0, 0];
    function boi(dt) {
      if (!ca) return; ca.t += dt; if (ca.t < 0) return; const c = ca, tau = c.t - c.te; let s; if (tau < 0) s = c.v * tau; else if (tau < c.Tb) { const f = tau / c.Tb * 64, i = Math.min(63, f | 0); s = mix(bangDai[i], bangDai[i + 1], f - i); } else s = c.dai + c.v * .92 * (tau - c.Tb);
      c.sd = s; const q = clamp(tau / c.Tb, -.4, 1.5), nhip = 5.6 * c.t + c.p; for (let i = 0; i <= 32; i++) { const u = i / 32; duong(s - u * L, tam); nut[i * 4] = tam[0]; nut[i * 4 + 1] = tam[1]; }
      for (let i = 0; i <= 32; i++) { const a = Math.max(0, i - 2), b = Math.min(32, i + 2); let x = nut[a * 4] - nut[b * 4], y = nut[a * 4 + 1] - nut[b * 4 + 1]; const l = Math.hypot(x, y) || 1; nut[i * 4 + 2] = x / l; nut[i * 4 + 3] = y / l; }
      const manh = mix(.055, .026, soft(0, .5, q)); for (let i = 6; i <= 32; i++) { const u = i / 32, k = (u - .19) * (u - .19) * manh * 1.5 * L * Math.sin(nhip - u * 3.2) + (u > .6 ? -(u - .6) * (u - .6) * L * .28 * soft(.15, .6, q) : 0); nut[i * 4] += -nut[i * 4 + 3] * k; nut[i * 4 + 1] += nut[i * 4 + 2] * k; }
      for (let i = 0; i <= 32; i++) { const a = Math.max(0, i - 1), b = Math.min(32, i + 1), x = nut[a * 4] - nut[b * 4], y = nut[a * 4 + 1] - nut[b * 4 + 1], l = Math.hypot(x, y) || 1; nut[i * 4 + 2] = x / l; nut[i * 4 + 3] = y / l; }
      const X = x => c.dir > 0 ? x : w - x, x1 = X(c.xa), x2 = X(c.xb), g = L / 376, luc = clamp(g, .55, 1.05); if (!dt) return;
      /* nước dồn lên trước khi cá phá mặt nước, rồi thành gò phẳng quanh thân */
      if (s > -58 * U && s < L * .42) { const k = soft(-58 * U, 6, s); ep(X(c.xa + Math.min(0, s) * .2), mix(14, 70, k) * U * (1 - soft(L * .16, L * .46, s) * .6), L * .085 * mix(.45, 1.45, k), 38 * U, mix(8, 22, k), dt); if (!c.dau && s > -40 * U) { c.dau = true; dong(x1, .5, 50 * U); } }
      if (!c.ra && s > -4) { c.ra = 1; toe(x1, mat(x1), 120 * luc, 350 * Math.sqrt(g), L * .17, c.dir * 30); dong(x1, 1, 90 * U); suiBot(x1, 22, 16, 60 * U); nghe('vot', 0, luc); }
      if (s > 0 && s < L * 1.06) { const k = 1 - s / (L * 1.1); for (let i = dt * luc * (980 * (.35 + k) + (s < L * .16 ? 2300 : 0)) + rnd(); i >= 1; i--) toe(x1, mat(x1) - 2, 1, (300 * k + 130) * Math.sqrt(g), L * .20, c.dir * 26); dong(x1, dt * 3, 70 * U); }
      if (c.ra === 1 && s > L) { c.ra = 2; toe(x1, mat(x1), 190 * luc, 260 * Math.sqrt(g), L * .2); day(x1, -250 * U, 52 * U); day(x1 + c.dir * L * .30, 190 * U, 60 * U); }
      /* nước rũ khỏi thân khi đang bay */
      if (s > L * .2 && s < c.dai + L * .5) for (let i = dt * 620 * luc + rnd(); i >= 1; i--) { const u = rnd(), a = Math.min(32, (u * 32) | 0) * 4, y = nut[a + 1]; if (y > 4) giot(X(nut[a] + (rnd() - .5) * L * .10), -y + L * (.02 + rnd() * .09), c.dir * (30 + rnd() * 50) * U, -20 + rnd() * 50, (.8 + rnd() * 1.7) * mix(.72, 1, U), rnd() < .5); }
      if (!c.vao && s > c.dai - 3) { c.vao = 1; toe(x2, -4, 150 * luc, 440 * Math.sqrt(g), L * .15, c.dir * 24); day(x2 - c.dir * L * .26, 120 * U, 60 * U); dong(x2, 1.3, 120 * U); suiBot(x2, 26, 22, 70 * U); nghe('lao', 0, luc); }
      if (s > c.dai && s < c.dai + L * 1.02) { const k = 1 - (s - c.dai) / (L * 1.1), bung = Math.sin(Math.PI * clamp((s - c.dai) / L, 0, 1)); ep(X(c.xb + 6 * U), -mix(12, 50, bung) * U, L * (.075 + .055 * bung), 17 * U, 26, dt); for (let i = dt * luc * (1250 * (.3 + k) + (s < c.dai + L * .20 ? 4200 : 0)) + rnd(); i >= 1; i--) toe(x2, -4, 1, (400 * k + 120) * Math.sqrt(g), L * .20, c.dir * 14); dong(x2, dt * 4, 110 * U); if (rnd() < dt * 40) suiBot(x2, 20 + rnd() * h * .5, 1, 60 * U); }
      if (c.vao === 1 && s > c.dai + L * .98) { c.vao = 2; toe(x2, mat(x2), 420 * luc, 350 * Math.sqrt(g), L * .16); day(x2, 230 * U, 40 * U); dong(x2, 1.2, 130 * U); suiBot(x2, 30, 14, 80 * U); nghe('nho', .75); }
      if (s > c.dai + L * 1.02 + h * 1.5) { ca = null; nghi = 0; }
    }
    function nghe(...a) { if (age > .3) tieng.keu(...a); }

    /* ---------------- con trỏ, cá nhỏ, bọt, giọt */
    function chay(dt, now) {
      const p = ptr, trong = p.on && p.x > -30 && p.x < w + 30, m = trong ? mat(p.x) : 0, v = Math.hypot(p.vx, p.vy);
      if (trong && dt) {
        const sauN = p.y - m, gan = sauN < 0 ? Math.exp(-Math.pow(sauN / (20 * U), 2)) : Math.max(Math.exp(-Math.pow(sauN / (38 * U), 2)), .30 * (p.y < h ? 1 : 0)), r = 31 * U, dau = p.vx < 0 ? -1 : 1, a = Math.min(1100, Math.abs(p.vx)) * gan * 11.5 * dt;
        if (a > .01) for (let i = Math.max(0, Math.floor((p.x - r * 3) / DX)), e = Math.min(n, Math.ceil((p.x + r * 3) / DX)); i <= e; i++) { const d = (i * DX - p.x) / r * dau; V[i] += a * (d < 0 ? d * 1.15 : d + .10) * Math.exp(-d * d * .8) * U; }   // con trỏ rẽ nước: phía trước dồn lên, phía sau lõm xuống
        if (gan > .4 && Math.abs(p.vx) + Math.abs(p.vy) > 60) dong(p.x - dau * 14 * U, dt * Math.min(11, v * .016) * gan, 44 * U);
        const tr = p.truoc; if (tr != null && (tr < 0) !== (sauN < 0) && Math.abs(p.vy) > 40) { const f = clamp(Math.abs(p.vy) / 700, .12, 1); toe(p.x, m, (p.vy < 0 ? 95 : 46) * f + 6, (120 + 210 * f) * Math.sqrt(U), 16 * U, p.vx * .16); day(p.x, (p.vy < 0 ? 210 : -330) * f, 22 * U); dong(p.x, .5 + .6 * f, 46 * U); if (sauN > 0) suiBot(p.x, m + 14, 10 * f + 3, 26 * U); nghe('xi', 0, .05 + .13 * f, .012, .22 + .25 * f, 1700, 10500); }   // xuyên qua mặt nước
        else if (gan > .55 && sauN < 26 * U && Math.abs(p.vx) > 170) { for (let i = dt * Math.min(130, v * .16) + rnd(); i >= 1; i--) toe(p.x + dau * 6, m, 1, (70 + v * .16) * Math.sqrt(U), 14 * U, p.vx * .3); if (now > xiT) { xiT = now + .32 + rnd() * .3; nghe('xi', 0, .045, .02, .30, 2300, 10500); } }
        if (sauN > 4 && p.y < h && v > 46) { if (rnd() < dt * Math.min(26, 4 + v * .045)) suiBot(p.x, p.y, 1, 12 * U); if (now > bongT) { const k = sauN < 30 * U; bongT = now + (k ? .075 : .10) + rnd() * .11; const f = k ? 750 + rnd() * 1050 : 300 + rnd() * 420; nghe('bong', 0, f, f * (k ? 1.9 + rnd() * .5 : 2.6 + rnd() * .8), sau && sau.t > .4 ? .07 : (k ? .085 : .17), .07 + rnd() * .05); } }
        p.truoc = sauN;
      } else p.truoc = null;
      if (tap) { const [x, y] = tap; tap = null; if (y > mat(x) - 14 * U && y < h && x > 0 && x < w) { nghe('bong', 0, 640, 1290, .24, .10); suiBot(x, y, 9, 18 * U); if (y < mat(x) + 20 * U) { toe(x, mat(x), 34, 230 * Math.sqrt(U), 14 * U); day(x, -230, 18 * U); dong(x, 1, 50 * U); nghe('xi', 0, .12, .01, .35, 1600, 10500); } else { day(x, 60, 26 * U); dong(x, .4, 40 * U); } for (const f of fish) { const dx = f.x - x, dy = f.y - y, d = Math.hypot(dx, dy) || 1; if (d < 130 * U) { const q = (1 - d / (130 * U)) * 330; f.vx += dx / d * q; f.vy += dy / d * q * .7; f.vz += (rnd() - .5) * 2; } } } }
      /* đàn cá: tụ lại quanh một điểm trôi chậm, né con trỏ và né cá voi */
      const gx = w * (.5 + .25 * Math.sin(now * .17 + 1)), gy = h * (.48 + .10 * Math.sin(now * .31)), rx = Math.min(w * .25, 190), ry = h * .34, hx = ca && ca.t > 0 ? (ca.dir > 0 ? nut[12 * 4] : w - nut[12 * 4]) : -999, hy = ca && ca.t > 0 ? -nut[12 * 4 + 1] : -999, lui = sau && sau.t > .7 && sau.t < 3.2;
      if (dt) for (const f of fish) {
        let ax = (gx + f.ox * rx - f.x) * .75 + Math.sin(now * (.45 + f.k * .5) + f.k * 40) * 30, ay = (gy + f.oy * ry - f.y) * 1.2 + Math.cos(now * (.6 + f.k * .6) + f.k * 70) * 15, az = (.5 + .42 * Math.sin(now * .45 + f.p) - f.z) * .8;
        if (trong) { const dx = f.x - p.x, dy = f.y - p.y, d = Math.hypot(dx, dy) + 1, R = (72 + v * .05) * U; if (d < R) { const q = (1 - d / R) * (760 + v * 1.1) / d; ax += dx * q; ay += dy * q; az += (f.k - .5) * 9; } }
        { const dx = f.x - hx, dy = f.y - hy, d = Math.hypot(dx, dy) + 1, R = L * .42; if (d < R) { const q = (1 - d / R) * 1000 / d; ax += dx * q; ay += dy * q * .6; } } if (lui) { ax += 420 + 260 * f.k; ay *= .4; }
        f.vx += ax * dt; f.vy += ay * dt; f.vz += az * dt; const sp = Math.hypot(f.vx, f.vy), M = (30 + 26 * f.s + (lui ? 150 : 0)) * U; if (sp > M) { const q = Math.exp(-2.6 * dt * (1 - M / sp)); f.vx *= q; f.vy *= q; } f.vy *= Math.exp(-1.2 * dt); f.vz *= Math.exp(-1.5 * dt); f.x += f.vx * dt; f.y += f.vy * dt; f.z = clamp(f.z + f.vz * dt, 0, 1); const top = Math.max(9, mat(f.x) + 11); if (f.y < top) { f.y = top; f.vy = Math.abs(f.vy) * .3; } if (f.y > h - 9) { f.y = h - 9; f.vy = -Math.abs(f.vy) * .3; } if (f.x < 12) { f.x = 12; f.vx = Math.abs(f.vx); } if (f.x > w - 12) { f.x = w - 12; f.vx = -Math.abs(f.vx); }
        let yw = Math.atan2(-(f.vz * 40 + Math.sin(now * .5 + f.p) * 9), Math.abs(f.vx) + 3); if (f.vx < 0) yw = Math.PI - yw; let dy = yw - f.yaw; dy -= Math.round(dy / TAU) * TAU; f.yaw += dy * Math.min(1, 6 * dt); f.pit += (clamp(Math.atan2(-f.vy, Math.abs(f.vx) + 14), -1.1, 1.1) * (f.vx < 0 ? -1 : 1) - f.pit) * Math.min(1, 6 * dt); f.p += dt * (5 + sp * .11);
      }
      for (let i = bub.length - 1; i >= 0; i--) { const b = bub[i]; b.y -= b.v * dt; b.x += Math.sin(now * 3 + b.p) * 9 * dt; if (b.y < mat(b.x) + b.r) { if (dt && b.r > 2) dong(b.x, .12, 14); bub.splice(i, 1); } }
      const G = 560 * U; for (let i = drop.length - 1; i >= 0; i--) { const d = drop[i]; d.t += dt; d.vy += G * dt; const c = Math.exp(-.42 * dt); d.vx *= c; d.x += d.vx * dt; d.y += d.vy * dt; let bo = d.y > sh - T + 8; if (!bo && !d.truoc && d.vy > 0 && d.t > .12 && d.x > 4 && d.x < w - 4 && d.y > mat(d.x)) { bo = true; const j = Math.round(d.x / DX); V[j] -= 5 * d.r; A[j] = Math.min(1.1, A[j] + .05 * d.r); } if (bo) { drop[i] = drop[drop.length - 1]; drop.pop(); } }
      if (dt) { p.vx *= Math.exp(-11 * dt); p.vy *= Math.exp(-11 * dt); }
    }

    /* ---------------- gửi câu hỏi: tối, rọi đèn, da cá lướt qua, mắt mở, rồi phóng lên */
    const uP = [0, 0, 0, 0], uE = [0, 0, 1, 0], uM = [0, 0, 0, 0]; let uD = 0, uG = 0;
    function duoiSau(dt, now) {
      uE[0] = w * (w < 460 ? .64 : .60); uE[1] = h * .60; uE[2] = Math.min(h * .235, w * .09); if (!sau) { uD = 0; uP[2] = 0; uG = 0; return; }
      const s = sau; s.q = (s.q || 0) + dt; if (s.giu) { s.t = Math.min(2.42, s.t + dt); dien = performance.now() + 6500; if (s.q > s.u) { s.u += 2.2; nghe('u', 0, 2.5); } } else s.t += dt; if (s.tat) { s.tat -= dt * 2.4; if (s.tat <= 0) { sau = null; uD = uG = uP[2] = 0; dien = 0; nghi = 0; return; } }
      const t = s.t, con = s.tat ? soft(0, 1, s.tat) : 1; uD = soft(.02, .50, t) * (1 - soft(3.02, 3.42, t)); uG = soft(.72, 1.15, t) * (1 - soft(2.88, 3.0, t)); uP[2] = soft(.20, .72, t) * (1 - soft(2.86, 3.06, t)); uP[3] = h * 1.12; uD *= con; uG *= con; uP[2] *= con;
      const co = ptr.on && ptr.x > -20 && ptr.x < w + 20 && ptr.y > -30 && ptr.y < h + 30, ax = w * mix(.70, .29, soft(.15, 1.35, t)) + Math.sin(s.q * 1.7) * 7, ay = h * (.58 - .12 * soft(.3, 1.5, t) + .05 * Math.sin(s.q * 2.3)); s.nam = co ? Math.min(1, s.nam + dt * 5) : Math.max(0, s.nam - dt * 3); if (co) { s.px = ptr.x; s.py = ptr.y; } uP[0] = mix(ax, s.px, s.nam); uP[1] = mix(ay, clamp(s.py, 4, h - 4), s.nam);
      uM[0] = 6.4 * Math.pow(1 - soft(.6, 1.86, t), 1.25) + .12 * Math.sin(s.q * 1.1); const dx = uP[0] - uE[0], dy = uP[1] - uE[1], d = Math.hypot(dx, dy) || 1, k = Math.min(1, d / (uE[2] * 3)); uM[1] += (dx / d * .15 * k - uM[1]) * Math.min(1, dt * 7); uM[2] += (dy / d * .11 * k - uM[2]) * Math.min(1, dt * 7); uE[3] = soft(1.92, 2.20, t) * (1 - .0 * t); const nhay = soft(2.50, 2.56, t) * (1 - soft(2.58, 2.68, t)); uE[3] *= 1 - nhay * .9; if (s.giu && t > 2.4) { const c = (s.q + 1.4) % 3.7; uE[3] *= 1 - .92 * soft(3.2, 3.27, c) * (1 - soft(3.32, 3.44, c)); }
      if (!s.tat && !s.b && t > 1.86) { s.b = 1; nghe('keu'); } if (!s.c && t > 2.98) { s.c = 1; nghe('trao'); toe(uP[0], mat(uP[0]), 60, 250 * Math.sqrt(U), 20 * U); day(uP[0], 160, 26 * U); }
      if (!s.a && t > 3.50) { s.a = 1; if (CA) phong(1); } if (t > 4.0 && uD < .002) sau = null;
    }

    function hinh(now) {
      const dk = E.dark() ? 0 : 1, chung = q => { gl.useProgram(q.p); const u = q.u; u.uV && gl.uniform4f(u.uV, S, T, sw, sh); u.uB && gl.uniform4f(u.uB, w, h, 22, U); u.uP && gl.uniform4fv(u.uP, uP); u.uE && gl.uniform4fv(u.uE, uE); u.uM && gl.uniform4fv(u.uM, uM); u.uT && gl.uniform1f(u.uT, now % 600); u.uD && gl.uniform1f(u.uD, uD); u.uSang && gl.uniform1f(u.uSang, sang); u.uG && gl.uniform1f(u.uG, uG); u.uDX && gl.uniform1f(u.uDX, DX); u.uN && gl.uniform1f(u.uN, n); u.uH && gl.uniform1i(u.uH, 0); u.uMau && gl.uniform1i(u.uMau, 1); u.uPhap && gl.uniform1i(u.uPhap, 2); u.uDa && gl.uniform1i(u.uDa, 3); u.uTrong && gl.uniform1i(u.uTrong, 4); u.uNham && gl.uniform1i(u.uNham, 5); u.uVet && gl.uniform1i(u.uVet, 6); u.uNen && gl.uniform1f(u.uNen, dk); u.uSg && gl.uniform1f(u.uSg, dk); return u; };
      gl.disable(gl.DEPTH_TEST); gl.clearColor(0, 0, 0, 0); gl.clear(gl.COLOR_BUFFER_BIT | gl.DEPTH_BUFFER_BIT); P.anh.forEach((x, i) => { gl.activeTexture(gl.TEXTURE1 + i); gl.bindTexture(gl.TEXTURE_2D, x); }); gl.activeTexture(gl.TEXTURE0); gl.bindTexture(gl.TEXTURE_2D, P.tex); gl.texSubImage2D(gl.TEXTURE_2D, 0, 0, 0, n + 1, 1, gl.RGBA, gl.FLOAT, B);
      gl.bindVertexArray(P.vMat); gl.uniform1f(chung(P.tren).uTren, 1); gl.drawArrays(gl.TRIANGLE_STRIP, 0, ds); gl.uniform1f(chung(P.mat).uTren, 0); gl.drawArrays(gl.TRIANGLE_STRIP, 0, ds);
      const D = P.dHat; let k = 0; for (const q of hat) { const x = ((q.x + now * .004 * q.v) % 1) * w, y = ((q.y + Math.sin(now * .2 + q.p) * .04 + 1) % 1) * h; if (y < mat(x) + 3) continue; D.set([x, y, q.r, q.r, 0, .55, q.s, 2], k++ * 8); } const veHat = (d, m) => { if (!m) return; gl.bindVertexArray(P.vHat); gl.bindBuffer(gl.ARRAY_BUFFER, P.bHat); gl.bufferSubData(gl.ARRAY_BUFFER, 0, d, 0, m * 8); chung(P.hat); gl.drawArraysInstanced(gl.TRIANGLE_STRIP, 0, 4, m); }; veHat(D, k);
      const F = P.dNho; fish.sort((a, b) => b.z - a.z); fish.forEach((f, i) => F.set([f.x, f.y, f.z, 11.5 * f.s * mix(1.1, .78, f.z) * mix(.8, 1, U), f.yaw, f.pit, f.p, f.k], i * 8)); gl.bindVertexArray(P.vNho); gl.bindBuffer(gl.ARRAY_BUFFER, P.bNho); gl.bufferSubData(gl.ARRAY_BUFFER, 0, F, 0, fish.length * 8); gl.uniform1f(chung(P.nho).uLui, sau ? 1 - soft(1.35, 1.9, sau.t) * (1 - soft(3.3, 3.9, sau.t)) : 1); gl.drawElementsInstanced(gl.TRIANGLES, NHO.I.length, gl.UNSIGNED_SHORT, 0, fish.length);
      if (CA && ca && ca.t > 0) { const q = clamp((ca.t - ca.te) / ca.Tb, -.3, 1.3), u = chung(P.ca); gl.enable(gl.DEPTH_TEST); gl.uniform4fv(u.uS, nut); const lan = mix(mix(-1.02, -.30, soft(-.05, .52, q)), .22, soft(.55, 1.05, q)); gl.uniform4f(u.uQ, L, lan, lan * .45 - .12, ca.dir); const vay = Math.sin(ca.t * 3.1 + ca.p) * .16; const xoe = mix(-.62, .02, soft(.02, .55, q)) + .42 * soft(.72, 1.1, q); gl.uniform4f(u.uF, xoe + vay, xoe - vay * .8, nut[14 * 4], .16 * (1 - 2 * soft(.2, .9, q))); gl.bindVertexArray(P.vCa); for (const g of [1, -1]) { gl.uniform1f(u.uG2, g); gl.drawElements(gl.TRIANGLES, CA.I.length, gl.UNSIGNED_SHORT, 0); } gl.disable(gl.DEPTH_TEST); }
      k = 0; for (const b of bub) D.set([b.x, b.y, b.r, b.r, 0, .9, b.s, 1], k++ * 8); const day_ = sh - T; for (const d of drop) { const v = Math.hypot(d.vx, d.vy), e = clamp(v / (430 * U), 0, 1), a = Math.min(1, (day_ - d.y) / (56 * U), (d.x + S) / 20, (w + S - d.x) / 20, d.t * 30); if (a <= .02) continue; D.set([d.x, d.y, d.r * (1 + e * 1.35), d.r * (1 - e * .20), Math.atan2(d.vy, d.vx), a, d.s, 0], k++ * 8); } veHat(D, k); gl.bindVertexArray(null);
    }

    /* ---------------- nút tắt tiếng, con trỏ */
    const nutT = document.createElement('button'); nutT.type = 'button'; nutT.className = 'season-snd'; const veNut = () => { const t = tieng.on ? (vi() ? 'Tắt tiếng' : 'Mute') : (vi() ? 'Bật tiếng' : 'Unmute'); nutT.setAttribute('aria-label', t); nutT.title = t; nutT.innerHTML = `<svg class="i s15" viewBox="0 0 24 24" aria-hidden="true"><path d="M11 5 6 9H3v6h3l5 4Z"/>${tieng.on ? '<path d="M15 9.2a4 4 0 0 1 0 5.6M17.8 6.4a8 8 0 0 1 0 11.2"/>' : '<path d="m16 9.5 5 5M21 9.5l-5 5"/>'}</svg>`; }; veNut(); window.Lang && Lang.on(veNut); nutT.onclick = () => tieng.dat(!tieng.on);
    const dau = e => { if (!cv.isConnected || !w) return null; const r = form.getBoundingClientRect(), t = r.width / w || 1; return [(e.clientX - r.left) / t, (e.clientY - r.top) / t]; };
    const di = e => { const q = dau(e); if (!q) return; let [x, y] = q; const t = performance.now(); if (giu && giu.arm) { x = clamp(x, 4, w - 4); y = clamp(y, 4, h - 4); } else if (x < -S || x > w + S || y < -T * .5 || y > h + 60) { ptr.on = false; return; } if (ptr.on) { const d = Math.max(8, t - ptr.lt) / 1000; ptr.vx = mix(ptr.vx, clamp((x - ptr.lx) / d, -1300, 1300), .5); ptr.vy = mix(ptr.vy, clamp((y - ptr.ly) / d, -1300, 1300), .5); } ptr.on = true; ptr.x = ptr.lx = x; ptr.y = ptr.ly = y; ptr.lt = t; };
    /* giữ rồi kéo: nước tối lại, tay cầm đèn rọi, mắt cá mở ra và nhìn theo; thả tay thì cá phóng lên. Bấm nhanh vẫn chỉ nổi bong bóng */
    let giu = null, giuXong = 0; const oNhap = form.querySelector('textarea, input');
    const batGiu = e => { if (e.button || giu || !ok || !form.contains(e.target) || e.target.closest('button, a, .season-menu') || (e.target === oNhap && oNhap.value)) return; const chuot = e.pointerType === 'mouse', g = giu = { id: e.pointerId, x: e.clientX, y: e.clientY, chuot, arm: false }; setTimeout(() => { if (giu === g) g.arm = true; }, chuot ? 190 : 260); };
    const tha = e => { if (!giu || (e && e.pointerId != null && e.pointerId !== giu.id)) return; giu = null; form.classList.remove('dang-giu'); const s = sau; if (!s || !s.giu) return; giuXong = performance.now(); s.giu = false; if (s.t < .9) s.tat = 1; else { if (s.t > 2.4) s.t = 2.8; dien = performance.now() + 7500; } };
    const keo = e => { if (!giu || e.pointerId !== giu.id) return; if (giu.chuot ? e.buttons === 0 : !giu.arm && Math.hypot(e.clientX - giu.x, e.clientY - giu.y) > 10) tha(e); };
    const toiDan = () => { if (!giu || !giu.arm || sau || ca || !CA) return; sau = { t: 0, q: 0, u: 2.3, giu: true, nam: 0, px: ptr.x, py: ptr.y }; uM[1] = uM[2] = 0; wait = 0; nghi = 0; form.classList.add('dang-giu'); nghe('gui'); nghe('u', .3, 2.5); };
    let roi = 0; const ac = new AbortController(), nghe_ = (o, k, f) => o.addEventListener(k, f, { passive: true, signal: ac.signal });
    const batTay = e => { clearTimeout(roi); if (e.isTrusted !== false) tieng.mo(); di(e); if (ptr.on && !e.target.closest('button, .season-menu')) tap = [ptr.x, ptr.y]; }, nha = e => { if (e.pointerType !== 'mouse') { tieng.mo(); clearTimeout(roi); roi = setTimeout(() => { ptr.on = false; }, 320); } };
    if (!reduce) { nghe_(window, 'pointermove', di); nghe_(window, 'pointerdown', batTay); nghe_(window, 'pointerup', nha); nghe_(window, 'pointercancel', nha); nghe_(document.documentElement, 'pointerleave', () => { ptr.on = false; }); nghe_(window, 'keydown', () => tieng.mo()); nghe_(window, 'pointerdown', batGiu); nghe_(window, 'pointermove', keo); nghe_(window, 'pointerup', tha); nghe_(window, 'pointercancel', tha); nghe_(window, 'blur', () => tha());
      const chan = (k, f) => form.addEventListener(k, f, { passive: false, signal: ac.signal }); chan('touchmove', e => { if (giu && giu.arm && e.cancelable) e.preventDefault(); }); chan('contextmenu', e => { if (giu || performance.now() - giuXong < 500) e.preventDefault(); }); chan('mousedown', e => { if (e.button === 0 && form.classList.contains('co-3d') && !e.target.closest('button, a, input, textarea, .season-menu')) e.preventDefault(); });   // kéo trên mặt nước không bôi đen chữ của trang
      nghe_(form, 'click', e => { if (oNhap && form.classList.contains('co-3d') && matchMedia('(pointer: coarse)').matches && performance.now() - giuXong > 500 && !e.target.closest('button, a, .season-menu')) oNhap.focus(); }); nghe_(form, 'input', () => { const t = performance.now(); if (t - go > 45) { go = t; nghe('go'); } }); }
    if (cungLuc) for (let i = 0; i < 400 && !gl.isContextLost() && !dich.every(c => gl.getProgramParameter(c.p, cungLuc.COMPLETION_STATUS_KHR)); i++) await new Promise(r => setTimeout(r, 16));
    await yen(); if (!khoi(dich)) return null;
    return {
      gl: true, canvas: cv,
      on() { form.prepend(cv); form.classList.toggle('giu-duoc', !reduce); const l = form.querySelector('.chat-left'); if (l && !reduce) l.append(nutT); tieng.nut.add(veNut); tieng.lai(); age = 0; wait = 1.5; ca = sau = null; drop.length = bub.length = 0; if (H) { H.fill(0); V.fill(0); A.fill(0); } },
      off() { tha(); form.classList.remove('giu-duoc', 'nuoc-toi'); cv.remove(); nutT.remove(); tieng.nut.delete(veNut); tieng.im(); }, huy() { ac.abort(); },
      resize() { if (ok) resize(); },
      send() { giu = null; form.classList.remove('dang-giu'); if (sau || !ok) return; dien = performance.now() + 9000; sau = { t: 0, nam: 0, px: ptr.x, py: ptr.y }; uM[1] = uM[2] = 0; wait = 0; if (ca && ca.sd < 0) ca = null; tieng.mo(); nghe('gui'); nghe('u', .55, 2.45); },
      nhay(x) { if (ok && CA && !ca && !sau) phong(x != null && x > w / 2 ? -1 : 1); },
      frame(dt, now) {
        if (!ok || !w) return; age += dt; toiDan(); if (performance.now() < dien) { wait = 0; nghi = 0; } else if (dt && CA && !sau && !ca) { nghi += dt; if (wait > 0) { wait -= dt; if (wait <= 0) phong(1); } else if (nghi > 34 && document.activeElement !== form.querySelector('textarea')) { nghi = 0; phong(rnd() < .5 ? 1 : -1); } }
        duoiSau(dt, now); song(dt, now); chay(dt, now); boi(dt); form.classList.toggle('nuoc-toi', uD > .42); sang += ((ca && ca.t > 0 ? 1 : 0) - sang) * Math.min(1, dt * (ca ? 2.4 : .5)); hinh(now);
      },
      _: { batGiu, tha, keo, get giu() { return giu; }, get ca() { return ca; }, get sau() { return sau; }, get xong() { return !!CA; }, drop, fish, ptr, phong, cham(x, y) { tap = [x, y]; } }
    };
  }
  window.SeasonOcean = { dung, nhac };
})();
