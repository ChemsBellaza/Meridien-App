import sys
from PIL import Image, ImageDraw
M=['1','2','3','1-joie','1-triste','1-surprise','1-boude']
S=Image.new('RGB',(7*300,len(sys.argv[2:])*300),(42,110,90)); d=ImageDraw.Draw(S)
for j,s in enumerate(sys.argv[2:]):
    for i,m in enumerate(M):
        if not __import__('os').path.exists(f'coupe/{s}-{m}.png'): continue
        im=Image.open(f'coupe/{s}-{m}.png'); k=280/max(im.size); t=im.resize((int(im.width*k),int(im.height*k)))
        x,y=i*300+10,j*300+10; S.paste(t,(x,y),t)
        for f in range(1,10):
            X=x+t.width*f//10; Y=y+t.height*f//10
            d.line((X,y,X,y+6),fill='white'); d.line((x,Y,x+6,Y),fill='white')
            for g in range(1,10): d.point((X,y+t.height*g//10),fill='white')
        d.text((x,y+284),f'{s}-{m} {t.width}x{t.height}',fill='white')
S.save(sys.argv[1])
