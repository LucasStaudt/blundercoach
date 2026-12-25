import * as THREE from "three";

/** Desenha a cena com o desfoque de maquete: nítida no meio, borrada em cima e embaixo. */
export function createMiniature(renderer: THREE.WebGLRenderer) {
  const sharp = new THREE.WebGLRenderTarget(4, 4, { type: THREE.HalfFloatType, samples: 4 });
  const halfway = new THREE.WebGLRenderTarget(4, 4, { type: THREE.HalfFloatType });
  const across = createBlur(false);
  const down = createBlur(true);
  const sheet = new THREE.Mesh<THREE.PlaneGeometry, THREE.Material>(new THREE.PlaneGeometry(2, 2), across);
  sheet.frustumCulled = false;
  const stage = new THREE.Scene().add(sheet);
  const camera = new THREE.OrthographicCamera(-1, 1, 1, -1, 0, 1);

  function pass(material: THREE.ShaderMaterial, from: THREE.WebGLRenderTarget, to: THREE.WebGLRenderTarget | null) {
    material.uniforms.map.value = from.texture;
    sheet.material = material;
    renderer.setRenderTarget(to);
    renderer.render(stage, camera);
  }

  return {
    resize(width: number, height: number, pixelRatio: number) {
      sharp.setSize(width * pixelRatio, height * pixelRatio);
      halfway.setSize(width * pixelRatio, height * pixelRatio);
      const reach = height * 0.0021;
      across.uniforms.direction.value.set(reach / width, 0);
      down.uniforms.direction.value.set(0, reach / height);
    },
    render(scene: THREE.Scene, view: THREE.Camera) {
      renderer.setRenderTarget(sharp);
      renderer.render(scene, view);
      pass(across, sharp, halfway);
      pass(down, halfway, null);
    },
    dispose() {
      sheet.geometry.dispose();
      for (const part of [sharp, halfway, across, down]) part.dispose();
    },
  };
}

function createBlur(last: boolean) {
  // Só a última passada escurece os cantos e converte as cores para a tela.
  const finish = last ? "float g=dot(c.rgb,vec3(.3,.59,.11)); c.rgb=mix(vec3(g),c.rgb,1.02); vec2 q=u-.5; c.rgb*=1.-dot(q,q)*.45;" : "";
  const output = last ? "#include <tonemapping_fragment>\n#include <colorspace_fragment>" : "";
  return new THREE.ShaderMaterial({
    uniforms: { map: { value: null }, direction: { value: new THREE.Vector2() } },
    depthTest: false,
    vertexShader: "varying vec2 u; void main(){ u=uv; gl_Position=vec4(position.xy,0.,1.); }",
    fragmentShader: `varying vec2 u; uniform sampler2D map; uniform vec2 direction;
      void main(){ float y=u.y-.47; float k=smoothstep(.17,.56,abs(y)); vec4 c=vec4(0.); float s=0.;
        for(int i=-6;i<=6;i++){ float w=exp(-float(i*i)/14.); c+=texture2D(map,u+direction*k*float(i))*w; s+=w; } c/=s;
        ${finish}
        gl_FragColor=vec4(c.rgb,1.);
        ${output} }`,
  });
}
