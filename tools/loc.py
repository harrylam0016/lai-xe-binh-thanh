# Loc du lieu goc truoc khi dua len kho cong khai (chay lai moi khi tai du lieu moi): python3 tools/loc.py
# - osm.json: bo the anh, lien he, va moi gia tri tro toi mang xa hoi, so dien thoai, email
# - places.json: chi giu co so ma tools/build.mjs co the dung (ten hop le, dung loai, nam tren cac tuyen trong bang Q), thay dia chi bang ten duong
import json,re,os
R=os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
XAU=re.compile(r'zalo|facebook|fbcdn|instagram|tiktok|goo\.gl|t\.me/|[\w.]+@[\w-]+\.\w|(?<!\d)(\+?84|0)([ .\-]*\d){8,10}(?!\d)',re.I)
SO=re.compile(r'[\s\-–/|:(]*((LH|liên hệ|CSKH|hotline|tel|zalo)[\s:.]*)?(?<!\d)(\+?84|0)([ .\-]*\d){8,10}(?!\d)\)?',re.I) # so dien thoai lan trong ten quan
KHOA=re.compile(r'^(image|wikimedia_commons|phone|fax|mobile|email|website|url|contact(:.*)?|delivery:website|operator:(phone|email|website)|addr:housenumber)$')
p=f'{R}/data/osm.json'; d=json.load(open(p)); n=0
for e in d['elements']:
    t=e.get('tags') or {}
    for k in [k for k,v in t.items() if KHOA.match(k) or XAU.search(str(v))]: del t[k]; n+=1
json.dump(d,open(p,'w'),ensure_ascii=False); print('osm.json bo',n,'the')
Q={'Nguyễn Gia Trí':r'nguyễn gia trí|nguyen gia tri|đường d2|\bd2\b','Nguyễn Văn Thương':r'nguyễn văn thương|nguyen van thuong|đường d1','Ung Văn Khiêm':r'ung văn khiêm|ung van khiem','Xô Viết Nghệ Tĩnh':r'xô viết nghệ|xo viet nghe','Điện Biên Phủ':r'điện biên phủ|dien bien phu','Đường D5':r'đường d5|\bd5\b','Võ Oanh':r'võ oanh|vo oanh|đường d3','Tân Cảng':r'tân cảng|tan cang','Phan Đăng Lưu':r'phan đăng lưu|phan dang luu','Bạch Đằng':r'bạch đằng|bach dang','Lê Quang Định':r'lê quang định|le quang dinh','Nơ Trang Long':r'nơ trang long|no trang long','Phan Văn Trị':r'phan văn trị|phan van tri','Lê Văn Duyệt':r'lê văn duyệt|le van duyet','Đinh Bộ Lĩnh':r'đinh bộ lĩnh|dinh bo linh','Nguyễn Xí':r'nguyễn xí|nguyen xi','Phạm Văn Đồng':r'phạm văn đồng|pham van dong','Chu Văn An':r'chu văn an|chu van an','Nguyễn Văn Đậu':r'nguyễn văn đậu|nguyen van dau','Đường Bùi Hữu Nghĩa':r'bùi hữu nghĩa|bui huu nghia','Hoàng Hoa Thám':r'hoàng hoa thám|hoang hoa tham'}
LOAI=re.compile(r'restaurant|eatery|cafe|coffee|bar|beverage|food|bakery|dessert|pizza|noodle|tea|store|shop|beauty|salon|hotel|gym|fitness|bank|pharm|school|education|optic|dent|apparel|electronics|laundry|auto|flower|gift|lodging|mall|market')
BO=re.compile(r'massage|spa\b|fwb|bar club|casino|vape|cầm đồ|vay |rút tiền|nhà riêng|nhà của|phòng khám|bác sĩ|\d{6}',re.I); CAT=re.compile(r'massage|casino|adult|tobacco|smok|doctor|clinic|pawn|loan',re.I)
p=f'{R}/data/places.json'; L=json.load(open(p)); O=[]
# gan tuyen: khung toa do 60 m quanh tim duong cua tam tuyen
seg={}; W={}
for e in d['elements']:
    t=e.get('tags') or {}
    if e['type']=='way' and t.get('highway') and t.get('name') in Q and e.get('geometry'): W.setdefault(t['name'],[]).append([(g['lon']*109362,g['lat']*110608) for g in e['geometry'] if g])
def gan(x,y,g,r=60):
    for w in W.get(g,[]):
        for a,b in zip(w,w[1:]):
            dx,dy=b[0]-a[0],b[1]-a[1]; l=dx*dx+dy*dy or 1; k=max(0,min(1,((x-a[0])*dx+(y-a[1])*dy)/l))
            if (a[0]+dx*k-x)**2+(a[1]+dy*k-y)**2<r*r: return True
    return False
for q in L:
    n,a,c=SO.sub('',q.get('name') or '').strip(),q.get('addr') or '',q.get('cat') or ''
    if (q.get('conf') or 0)<.3 or q.get('st') in('closed','permanently_closed') or not LOAI.search(c) or BO.search(n) or CAT.search(c): continue
    st=[g for g,r in Q.items() if re.search(r,a,re.I)]; x,y=q['lon']*109362,q['lat']*110608
    if not st and not any(gan(x,y,g) for g in Q): continue
    O.append({'name':n,'cat':c,'conf':q['conf'],'addr':('0/0 ' if re.search(r'\d/\d',a) else '')+', '.join(st),'st':q.get('st'),'lon':q['lon'],'lat':q['lat']})
open(p,'w').write('[\n'+',\n'.join('\t'+json.dumps(o,ensure_ascii=False,separators=(',',':')) for o in O)+'\n]\n'); print('places.json',len(L),'->',len(O),'dong')
