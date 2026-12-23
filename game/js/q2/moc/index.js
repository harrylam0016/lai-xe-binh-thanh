// Gom cac goi moc dung tay cua quan 2. Moi goi la mot file export default [ { id, x, z, r, xa(K), gan(K) }, ... ]; goi loi thi bo qua, game van chay.
const GOI = ['cau', 'ga', 'thu-thiem', 'thap', 'cat-lai', 'cong-cong', 'quan-1'];
export const napMoc = async () => (await Promise.all(GOI.map(k => import(`./${k}.js`).then(m => m.default || []).catch(e => { console.error('Không nạp được mốc ' + k, e); return []; })))).flat();
