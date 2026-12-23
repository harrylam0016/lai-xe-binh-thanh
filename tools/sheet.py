import sys
from PIL import Image
d,out,*n=sys.argv[1:]
im=[Image.open(f'{d}/{i}.png').convert('RGB') for i in n]
w,h=im[0].size; c=2 if len(n)>1 else 1; r=(len(n)+1)//2
W=Image.new('RGB',(w*c,h*r))
for i,m in enumerate(im): W.paste(m,((i%c)*w,(i//c)*h))
W.save(f'{d}/{out}.jpg',quality=86)
