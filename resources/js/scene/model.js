// Reads the scene files in public/scenes. They are plain glTF, made in Blender by tools/scenes:
// the light is already baked into the points, so nothing here needs lamps or shadows.
import { BufferAttribute, BufferGeometry, DoubleSide, Group, InterleavedBuffer, InterleavedBufferAttribute, LinearFilter, LinearMipmapLinearFilter, Mesh, MeshBasicMaterial, Texture } from 'three';

const SIZE = { SCALAR: 1, VEC2: 2, VEC3: 3, VEC4: 4 };
const KIND = { 5121: Uint8Array, 5122: Int16Array, 5123: Uint16Array, 5125: Uint32Array };

export async function model(url) {
  const res = await fetch(url);
  if (!res.ok) throw new Error(`HTTP ${res.status}`);
  const file = await res.arrayBuffer();
  const length = new DataView(file).getUint32(12, true);
  const j = JSON.parse(new TextDecoder().decode(new Uint8Array(file, 20, length)));
  const start = 28 + length;
  const bytes = (v) => file.slice(start + v.byteOffset, start + v.byteOffset + v.byteLength);

  const points = (i) => {
    const a = j.accessors[i];
    const v = j.bufferViews[a.bufferView];
    const Kind = KIND[a.componentType];
    const list = new Kind(bytes(v));
    const n = SIZE[a.type];
    const step = v.byteStride ? v.byteStride / Kind.BYTES_PER_ELEMENT : n;
    return step === n ? new BufferAttribute(list, n, a.normalized) : new InterleavedBufferAttribute(new InterleavedBuffer(list, step), n, 0, a.normalized);
  };
  const pictures = await Promise.all((j.images ?? []).map(async (im) => {
    const t = new Texture(await createImageBitmap(new Blob([bytes(j.bufferViews[im.bufferView])], { type: im.mimeType }), { premultiplyAlpha: 'none' }));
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
