// Turns simple solids into one mesh with a colour per corner, so a whole street
// is a single draw call on a cheap phone.
import {
  BoxGeometry, BufferGeometry, Color, CylinderGeometry, Euler, Float32BufferAttribute, IcosahedronGeometry, Matrix4, Quaternion, Vector3,
} from 'three';

const unit = {
  box: new BoxGeometry(1, 1, 1).toNonIndexed(),
  ball: new IcosahedronGeometry(1, 1),
};
const v = new Vector3();
const c = new Color();
const at = (x, y, z, rx = 0, ry = 0, rz = 0, sx = 1, sy = 1, sz = 1) => new Matrix4().compose(
  new Vector3(x, y, z), new Quaternion().setFromEuler(new Euler(rx, ry, rz)), new Vector3(sx, sy, sz),
);

export class Shapes {
  constructor() { this.points = []; this.colors = []; this.base = new Matrix4(); }

  /** Everything added inside `draw` sits in a frame of its own. */
  within(x, y, z, turn, draw, size = 1) {
    const before = this.base;
    this.base = before.clone().multiply(at(x, y, z, 0, turn, 0, size, size, size));
    draw();
    this.base = before;
  }

  add(geometry, matrix, color) {
    const p = geometry.attributes.position;
    const m = this.base.clone().multiply(matrix);
    c.set(color);
    for (let i = 0; i < p.count; i++) {
      v.fromBufferAttribute(p, i).applyMatrix4(m);
      this.points.push(v.x, v.y, v.z);
      this.colors.push(c.r, c.g, c.b);
    }
  }

  /** x, y, z is the middle of the bottom face. */
  box(w, h, d, x, y, z, color, rx = 0, ry = 0, rz = 0) { this.add(unit.box, at(x, y + h / 2, z, rx, ry, rz, w, h, d), color); }

  /** A cylinder, cone or many-sided roof. x, y, z is the middle. */
  round(top, bottom, h, sides, x, y, z, color, rx = 0, ry = 0, rz = 0) {
    this.add(new CylinderGeometry(top, bottom, h, sides).toNonIndexed(), at(x, y, z, rx, ry, rz), color);
  }

  ball(w, h, d, x, y, z, color) { this.add(unit.ball, at(x, y, z, 0, 0, 0, w, h, d), color); }

  /** A bar from one point to another. */
  bar(a, b, thick, color) {
    const from = new Vector3(...a);
    const to = new Vector3(...b);
    const turn = new Quaternion().setFromUnitVectors(new Vector3(0, 1, 0), to.clone().sub(from).normalize());
    const m = new Matrix4().compose(from.clone().add(to).multiplyScalar(0.5), turn, new Vector3(thick, from.distanceTo(to), thick));
    this.add(unit.box, m, color);
  }

  flat(corners, color) {
    c.set(color);
    for (const i of [0, 1, 2, 0, 2, 3]) {
      v.set(...corners[i]).applyMatrix4(this.base);
      this.points.push(v.x, v.y, v.z);
      this.colors.push(c.r, c.g, c.b);
    }
  }

  geometry() {
    const g = new BufferGeometry();
    g.setAttribute('position', new Float32BufferAttribute(this.points, 3));
    g.setAttribute('color', new Float32BufferAttribute(this.colors, 3));
    g.computeVertexNormals();
    return g;
  }
}
