// Painted sky: gradient, sun, clouds, stars, aurora and a ringed planet.
import * as T from "three";
import { U, V } from "./materials";

export function sky() {
  const u = {
    top: { value: new T.Color() },
    mid: { value: new T.Color() },
    hor: { value: new T.Color() },
    sun: { value: new T.Color() },
    sd: { value: V(0, 0, -1) },
    star: { value: 0 },
    aur: { value: 0 },
    cl: { value: 1 },
    disc: { value: 0.03 },
    planet: { value: 0 },
    t: U.uT,
  };
  const o = new T.Mesh(
    new T.SphereGeometry(400, 48, 32),
    new T.ShaderMaterial({
      uniforms: u,
      side: T.BackSide,
      depthWrite: false,
      vertexShader:
        "varying vec3 d;void main(){d=position;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}",
      fragmentShader: `uniform vec3 top,mid,hor,sun,sd;uniform float star,aur,cl,disc,planet,t;varying vec3 d;
 float h2(vec2 p){p=fract(p*vec2(123.34,456.21));p+=dot(p,p+45.32);return fract(p.x*p.y);}
 float n2(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(h2(i),h2(i+vec2(1,0)),f.x),mix(h2(i+vec2(0,1)),h2(i+1.),f.x),f.y);}
 float fb(vec2 p){float a=.5,s=0.;for(int i=0;i<5;i++){s+=a*n2(p);p=p*2.03+vec2(7.1,3.7);a*=.5;}return s;}
 void main(){vec3 q=normalize(d);float y=q.y;vec3 c=mix(hor,mid,smoothstep(-.02,.3,y));c=mix(c,top,smoothstep(.22,.8,y));
 float sa=max(dot(q,sd),0.),ang=acos(min(sa,1.));c+=sun*(.55*pow(sa,24.)+.22*pow(sa,5.));
 vec2 g=vec2(atan(q.x,-q.z)*46.,y*52.),ig=floor(g);float r=h2(ig+9.);vec2 o=fract(g)-.5-(vec2(h2(ig+3.),h2(ig+7.))-.5)*.7;c+=star*step(.84,r)*smoothstep(.11,.0,length(o))*(.7+.6*sin(t*1.5+r*90.))*smoothstep(.02,.3,y)*vec3(1.1,1.2,1.5);
 if(aur>.01){float a=g.x/46.,w=sin(a*3.+t*.2)*.07+sin(a*8.-t*.3)*.025;float b=exp(-pow((y-.42-w)*6.,2.))*(.6+.4*fb(vec2(a*14.,y*2.+t*.1)));c+=aur*b*mix(vec3(.05,.9,.65),vec3(.55,.2,1.),clamp((y-.36)*4.,0.,1.));}
 if(planet>.01){vec3 pd=normalize(vec3(-.42,.36,-1.));vec3 e=q-pd*dot(q,pd);vec3 rx=normalize(cross(vec3(0,1,0),pd)),ry=cross(pd,rx);vec2 p=vec2(dot(e,rx),dot(e,ry))/.17;p=mat2(.94,-.34,.34,.94)*p;float l=length(p);float R=length(p*vec2(1.,3.6));float ring=smoothstep(1.35,1.42,R)*smoothstep(2.15,2.05,R)*(.55+.45*sin(R*26.));float body=smoothstep(1.,.985,l);vec3 pc=mix(vec3(.95,.55,.3),vec3(1.,.82,.6),.5+.5*sin(p.y*11.+fb(p*3.)*4.))*(.12+1.1*clamp(dot(vec3(p,sqrt(max(0.,1.-l*l))),normalize(vec3(-.8,.45,.4))),0.,1.));c=mix(c,pc,body*planet);c=mix(c,vec3(1.,.8,.6)*.9,ring*planet*.75*(1.-body*step(0.,p.y)));}
 c+=sun*smoothstep(disc,disc*.88,ang)*3.;
 if(cl>.01&&y>.015){vec2 p=q.xz/(y+.16)*1.15+vec2(t*.012,0.);float f=fb(p),m=smoothstep(.46,.72,f);float l=clamp((f-fb(p+normalize(sd.xz)*.16))*3.2+.55,0.,1.);vec3 k=mix(mix(mid,hor,.45)*.82,vec3(1.)*.55+sun*.55,l);c=mix(c,k,m*cl*smoothstep(.015,.2,y)*.92);}
 gl_FragColor=vec4(c,1.);}`,
    }),
  );
  o.renderOrder = -10;
  o.frustumCulled = false;
  return { o, u };
}
