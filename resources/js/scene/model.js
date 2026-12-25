// Reads the scene files in public/scenes: glTF, made in Blender and packed small by tools/scenes. The light is
// already baked into the points, so nothing here needs lamps or shadows.
import { Box3, BufferAttribute, BufferGeometry, DoubleSide, Group, InterleavedBuffer, InterleavedBufferAttribute, LinearFilter, LinearMipmapLinearFilter, Mesh, MeshBasicMaterial, Sphere, Texture, Vector3 } from 'three';

const SIZE = { SCALAR: 1, VEC2: 2, VEC3: 3, VEC4: 4 };
const KIND = { 5121: Uint8Array, 5122: Int16Array, 5123: Uint16Array, 5125: Uint32Array };

/** Undoes tools/scenes/pack.py: each column holds the steps from one number to the next. */
async function open(url, signal) {
  const res = await fetch(url, { signal });
  if (!res.ok) throw new Error(`HTTP ${res.status}`);
  let file = await res.arrayBuffer();
  const start = new Uint8Array(file, 0, 2);
  // A server may have unzipped it on the way already.
  if (start[0] === 0x1f && start[1] === 0x8b) file = await new Response(new Blob([file]).stream().pipeThrough(new DecompressionStream('gzip'))).arrayBuffer();
  const all = new Uint8Array(file);
  let at = 4 + new DataView(file).getUint32(0, true);
  const j = JSON.parse(new TextDecoder().decode(all.subarray(4, at)));
  const images = (j.images ?? []).map((im) => all.subarray(at, at += im.size));
  const columns = j.accessors.map((a) => {
    const Kind = KIND[a.componentType];
    const wide = Kind.BYTES_PER_ELEMENT;
    const n = SIZE[a.type];
    // Graphics chips like each point to start on a multiple of four bytes.
    const step = n === 1 ? 1 : (Math.ceil((n * wide) / 4) * 4) / wide;
    const list = new Kind(a.count * step);
    for (let c = 0; c < n; c += 1) {
      let last = 0;
      for (let i = 0; i < a.count; i += 1) {
        let z = all[at + i];
        for (let e = 1, up = 256; e < wide; e += 1, up *= 256) z += all[at + e * a.count + i] * up;
        last += z % 2 ? -(z + 1) / 2 : z / 2;
        list[i * step + c] = last;
      }
      at += wide * a.count;
    }
    return { list, n, step, normalized: Boolean(a.normalized), low: a.min, high: a.max };
  });
  return { j, images, columns };
}

/** The ball around a shape, from the file, so the phone needn't look at every point. */
function around({ low, high }) {
  return low && high ? new Box3(new Vector3(...low), new Vector3(...high)).getBoundingSphere(new Sphere()) : null;
}

export async function model(url, signal) {
  const { j, images, columns } = await open(url, signal);
  const points = (i) => {
    const { list, n, step, normalized } = columns[i];
    return step === n ? new BufferAttribute(list, n, normalized) : new InterleavedBufferAttribute(new InterleavedBuffer(list, step), n, 0, normalized);
  };
  const pictures = await Promise.all((j.images ?? []).map(async (im, i) => {
    const t = new Texture(await createImageBitmap(new Blob([images[i]], { type: im.mimeType }), { premultiplyAlpha: 'none' }));
    t.flipY = false;
    t.minFilter = LinearMipmapLinearFilter;
    t.magFilter = LinearFilter;
    t.anisotropy = 4;
    t.needsUpdate = true;
    return t;
  }));
  const paints = j.materials.map((m) => {
    const t = m.pbrMetallicRoughness.baseColorTexture;
    const clear = m.alphaMode === 'BLEND';
    return new MeshBasicMaterial({ name: m.name, vertexColors: !clear, map: t ? pictures[j.textures[t.index].extensions.EXT_texture_webp.source] : null, transparent: clear, depthWrite: !clear, side: DoubleSide });
  });
  const parts = {};
  const nodes = j.nodes.map((n) => {
    let o = new Group();
    if (n.mesh !== undefined) {
      const p = j.meshes[n.mesh].primitives[0];
      const shape = new BufferGeometry();
      shape.setAttribute('position', points(p.attributes.POSITION));
      if (p.attributes.COLOR_0 !== undefined) shape.setAttribute('color', points(p.attributes.COLOR_0));
      if (p.attributes.TEXCOORD_0 !== undefined) shape.setAttribute('uv', points(p.attributes.TEXCOORD_0));
      shape.setIndex(points(p.indices));
      shape.boundingSphere = around(columns[p.attributes.POSITION]);
      o = new Mesh(shape, paints[p.material]);
      if (paints[p.material].transparent) o.renderOrder = -2;
    }
    if (n.name) { o.name = n.name; parts[n.name] = o; }
    if (n.translation) o.position.fromArray(n.translation);
    if (n.rotation) o.quaternion.fromArray(n.rotation);
    if (n.scale) o.scale.fromArray(n.scale);
    return o;
  });
  j.nodes.forEach((n, i) => (n.children ?? []).forEach((c) => nodes[i].add(nodes[c])));
  return { parts, roots: j.scenes[0].nodes.map((i) => nodes[i]), about: j.scenes[0].extras, paints, pictures };
}
