import * as THREE from "three";
import { footprint, shadowMap } from "./vale";

// Restrict the warm grazing light to the actors so the plaza keeps its original lighting.
function edgeLight(shader: Parameters<THREE.Material["onBeforeCompile"]>[0]) {
  shader.fragmentShader=shader.fragmentShader.replace("#include <opaque_fragment>",`
    float grazing = float(gl_FrontFacing) * smoothstep(0.7, 1.0, 1.0 - clamp(dot(normal, normalize(vViewPosition)), 0.0, 1.0));
    float backlight = smoothstep(-0.5, 0.8, dot(normal, vec3(0.65, 0.76, 0.0)));
    outgoingLight += vec3(0.34, 0.185, 0.075) * grazing * (0.25 + 0.75 * backlight);
    #include <opaque_fragment>
  `);
}

// Solve the knee from a target ankle in model space. In the bind pose the
// joint axes are parallel, but the lower leg has a slight forward offset.
function legSolver(hips: THREE.Object3D, thigh: THREE.Object3D, shin: THREE.Object3D, foot: THREE.Object3D) {
  const upper=shin.position.length(), lower=foot.position.length();
  const upperRest=shin.position.clone().normalize(), lowerRest=foot.position.clone().normalize();
  const axis=new THREE.Vector3(), knee=new THREE.Vector3(), pole=new THREE.Vector3();
  const upperPose=new THREE.Quaternion(), lowerPose=new THREE.Quaternion();
  return (x:number,y:number,z:number,toeOut:number,pitch:number)=>{
    const hip=knee.copy(thigh.position).applyQuaternion(hips.quaternion).add(hips.position);
    axis.set(x,y,z).sub(hip);
    const reach=THREE.MathUtils.clamp(axis.length(),Math.abs(upper-lower)+.001,upper+lower-.001);
    axis.normalize();
    const along=(reach*reach+upper*upper-lower*lower)/(2*reach);
    pole.set(Math.sin(toeOut),0,Math.cos(toeOut));
    pole.addScaledVector(axis,-pole.dot(axis)).normalize();
    knee.copy(axis).multiplyScalar(along).addScaledVector(pole,Math.sqrt(Math.max(0,upper*upper-along*along)));
    lowerPose.setFromUnitVectors(lowerRest,axis.multiplyScalar(reach).sub(knee).normalize());
    upperPose.setFromUnitVectors(upperRest,knee.normalize());
    thigh.quaternion.copy(hips.quaternion).invert().multiply(upperPose);
    shin.quaternion.copy(upperPose).invert().multiply(lowerPose);
    foot.rotation.set(pitch,toeOut,0,"YXZ");
    foot.quaternion.premultiply(lowerPose.invert());
  };
}

export const HALF_STEP = 30;

export function player(model: THREE.Group, side: number) {
  const joint = (name: string) => model.getObjectByName(name)!;
  const hips = joint("Hips"), chest = joint("Chest"), head = joint("Head");
  const cape = joint("Cape"), restHeight = hips.position.y;
  // Leave room for the forearms in the high, rear town camera.
  cape.scale.set(.78,.86,1);
  model.traverse(o=>{
    if(!(o instanceof THREE.SkinnedMesh)) return;
    o.castShadow=true;
    for(const material of [o.material].flat()) material.onBeforeCompile=edgeLight;
  });
  const shade=shadowMap();
  const limbs = ["L","R"].map(s=>{
    const foot=joint("Foot"+s);
    const arm=joint("Arm"+s), elbow=joint("Elbow"+s);
    arm.scale.set(1.12,1.025,1.1);
    elbow.scale.set(1.06,1,1.04);
    return {
      arm, elbow, foot,
      place:legSolver(hips,joint("Thigh"+s),joint("Shin"+s),foot),
      contact:footprint(shade,40,55),
    };
  });
  model.add(...limbs.map(l=>l.contact));
  const victor=side>0;
  return (clock:number, stride:number, weight:number, angle:number)=>{
    model.rotation.y=angle;
    const beat=Math.sin(stride)*weight;
    // Linear stance keeps the supporting foot still as the root advances.
    const reach=2*Math.asin(Math.sin(stride))/Math.PI;
    // Ease through heel strike and toe-off without slowing the middle of stance.
    const end=Math.max(0,Math.abs(reach)-.84);
    const travel=reach-Math.sign(reach)*end*end/.32;
    const idle=1-weight;
    const breath=Math.sin(clock*(victor?1.7:2.1)+side);
    const transfer=Math.cos(stride)*weight;
    const sway=Math.sin(clock*.86+side)*idle;
    const glance=Math.pow(Math.max(0,Math.sin(clock*.72-side)),5)*idle;
    // The planted leg carries the pelvis. Shoulders counter-rotate on each step.
    hips.position.x=side*idle*(victor?4.7:3.4)+sway*.52-2.7*transfer;
    hips.position.y=restHeight-1.55-6*travel*travel*weight+.18*breath*idle;
    hips.rotation.set(0,-.092*beat+side*.09*idle,side*.048*idle-.047*transfer);
    chest.rotation.y=.21*beat+idle*(victor?-.25:.15);
    chest.rotation.z=-side*.107*idle+.07*transfer+.011*sway;
    cape.rotation.x=.06+.12*weight+.055*weight*Math.sin(stride*2-.7)+idle*.02*breath;
    cape.rotation.y=-.08*beat;
    chest.rotation.x=.075*weight+.014*breath+idle*(victor?-.035:.025);
    head.rotation.y=-.105*beat+idle*(victor?.22:-.135)-side*.31*glance;
    head.rotation.x=-.13+.016*breath-idle*(victor?.035:0)+.027*glance;
    head.rotation.z=idle*(victor?.011:.025)-.035*transfer+.04*side*glance;
    chest.scale.y=1+.008*breath;
    limbs.forEach(({arm,elbow,place,foot,contact},i)=>{
      const sign=i?-1:1;
      const swing=beat*sign;
      const lift=Math.max(0,sign*Math.cos(stride))**2*weight;
      const planted=side===sign;
      const width=planted?14:(victor?18:16);
      const stagger=planted?-5:(victor?10:8);
      const pitch=lift*(.14-.24*swing);
      place(sign*(width*idle+10*weight),9+lift*11,stagger*idle+travel*sign*weight*HALF_STEP,
        sign*(idle*(planted?.24:.36)+weight*.085),pitch);
      const bent=idle*Number(victor && sign===1);
      // The elbow trails the shoulder. Keep the wrist clear of the belt at rest.
      arm.rotation.z=sign*(.19+.045*weight+.14*bent+.014*breath);
      arm.rotation.x=.15+.43*swing+.15*bent+idle*(planted?.065:-.05)+.018*sway;
      elbow.rotation.x=-.36-.19*weight+.13*swing-.65*bent-.075*transfer;
      elbow.rotation.z=-sign*(.11+.045*idle+.78*bent);
      // Project the centre of the sole into the model's horizontal plane.
      const sole=contact.position.set(0,-9,4);
      model.worldToLocal(foot.localToWorld(sole));
      const gap=THREE.MathUtils.clamp(sole.y/7,0,1);
      contact.material.opacity=.94-.56*gap;
      contact.scale.setScalar(1+.25*gap);
      sole.y=.12;
    });
  };
}

