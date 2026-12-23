// Tháp quận 1 (Bitexco, Saigon Marina IFC, Vietcombank Tower...): hình ở ../xa-thap.js, một lưới dùng chung cho cả gần lẫn xa; ở đây chỉ thêm tường va chạm khi lại gần.
import { VONG } from '../xa-thap.js';
import { thapQuan1 } from '../xa.js';

const nhom = new Map(); for (const [ten, p, h] of VONG) (nhom.get(ten) || nhom.set(ten, []).get(ten)).push([p, h]);
export default [...nhom].map(([ten, L], i) => {
  let x = 0, z = 0; const p0 = L[0][0]; for (const q of p0) { x += q[0] / p0.length; z += q[1] / p0.length; } const r = Math.max(...L.flatMap(([p]) => p.map(q => Math.hypot(q[0] - x, q[1] - z))));
  return { id: 'q1-' + i, ten, x, z, r, xa: i ? null : () => thapQuan1(), gan: () => ({ rails: L.flatMap(([p, h]) => p.map((a, k) => { const b = p[(k + 1) % p.length]; return [a[0], a[1], b[0], b[1], -1, h]; })) }) };
});
