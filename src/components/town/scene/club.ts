import * as THREE from "three";
import { GLTFLoader } from "three/addons/loaders/GLTFLoader.js";
import { mapOf } from "@/core/road/map";
import { addVale, villageArt } from "./vale";
import { player } from "./rig";

export async function openClub(host:HTMLElement) {
  const scene=new THREE.Scene(), camera=new THREE.PerspectiveCamera(24,1,.1,70);
  const map=mapOf("town",1), loader=new GLTFLoader();
  const [local,victor,art]=await Promise.all([
    loader.loadAsync("/town/traveler.glb"),loader.loadAsync("/town/victor.glb?v=club4"),villageArt(map),
  ]);
  const time={value:0};
  if(art) addVale(scene,map,art,time,Math.random,true);
  scene.background=new THREE.Color("#eed9af");
  scene.add(local.scene,victor.scene,new THREE.HemisphereLight(0xfff5e9,0xcca686,1.65));
  [local.scene,victor.scene].forEach((model,i)=>{
    model.scale.setScalar(.01);
    model.position.set(12.5+(i?1:-1)*.59,.044,8.5);
  });
  const actors=[player(local.scene,-1),player(victor.scene,1)];
  const sun=new THREE.DirectionalLight(0xffe0b3,2.6);
  sun.position.set(8,7,12);
  sun.target.position.set(12.5,0,8.5);
  sun.castShadow=true;
  sun.shadow.mapSize.setScalar(1024);
  sun.shadow.normalBias=.012;
  const rim=new THREE.DirectionalLight(0xffbe72,2);
  rim.position.set(1,2,-3);
  scene.add(sun,sun.target,rim);
  const renderer=new THREE.WebGLRenderer({antialias:true});
  renderer.shadowMap.enabled=true;
  renderer.shadowMap.type=THREE.PCFShadowMap;
  renderer.setPixelRatio(Math.min(devicePixelRatio,2));
  const canvas=renderer.domElement;
  host.append(canvas);
  const resize=new ResizeObserver(()=>{
    camera.aspect=host.clientWidth/Math.max(1,host.clientHeight);
    camera.updateProjectionMatrix();
    renderer.setSize(host.clientWidth,host.clientHeight);
  });
  resize.observe(host);
  let angle=0, last=performance.now(), stride=0, weight=0;
  canvas.onpointerdown=e=>canvas.setPointerCapture(e.pointerId);
  canvas.onpointermove=e=>{if(canvas.hasPointerCapture(e.pointerId)) angle+=e.movementX*.014};
  const preview={
    walking:false, wide:false,
    dispose(){
      renderer.setAnimationLoop(null);
      resize.disconnect();
      scene.traverse(o=>{
        if(o instanceof THREE.Mesh || o instanceof THREE.Sprite || o instanceof THREE.Points){
          if(o instanceof THREE.SkinnedMesh) o.skeleton.dispose();
          if(!(o instanceof THREE.Sprite)) o.geometry.dispose();
          for(const m of [o.material].flat()){m.map?.dispose();m.dispose()}
        }
      });
      Object.values(art??{}).forEach(t=>t.dispose());
      sun.shadow.dispose();
      renderer.dispose();
      canvas.remove();
    },
  };
  const reduced=matchMedia("(prefers-reduced-motion: reduce)").matches;
  renderer.setAnimationLoop(now=>{
    const dt=Math.min(.05,(now-last)/1000);
    last=now;
    if(!reduced) time.value+=dt;
    weight=THREE.MathUtils.damp(weight,Number(preview.walking),12,dt);
    stride+=dt*7*weight;
    actors.forEach((pose,i)=>pose(time.value,stride+i*Math.PI,weight,angle-(i?1:-1)*.32));
    const distance=preview.wide?20:Math.max(5.65,5.2/camera.aspect);
    const tilt=preview.wide?.70:.29;
    camera.position.set(12.5,.96+distance*Math.sin(tilt),8.5+distance*Math.cos(tilt));
    camera.lookAt(12.5,.96,8.5);
    renderer.render(scene,camera);
  });
  return preview;
}
