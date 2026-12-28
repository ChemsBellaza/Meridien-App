from PIL import Image; import json,os
O='/home/user/meridien-app/public/veilleurs/'; os.makedirs(O,exist_ok=True)
T={'renard-1-malin':(217,278,183),'renard-1-surprise':(249,244,178),'renard-1-boude':(188,237,181),'renard-1-dodo':(246,246,136),'tortue-1':(727,580,369),'tortue-2':(150,240,131),'tortue-3':(170,255,130),'tortue-1-joie':(205,205,140),'tortue-1-triste':(190,250,118),'lapin-1':(168,235,100),'lapin-2':(170,284,110),'lapin-3':(166,274,103),'loutre-1-triste':(212,190,165),'ours-1':(150,145,120),'renard-1-joie':(225,300,187),
'lapin-1-joie':(279,225,111),'lapin-1-triste':(219,251,112),'loutre-1-joie':(271,271,166),'loutre-1':(222,229,148),'loutre-2':(317,230,138),'loutre-3':(409,197,128),
'ours-1-joie':(194,218,172),'ours-1-triste':(269,207,149),'ours-2':(199,193,131),'ours-3':(363,228,177),'renard-1':(233,294,151),'renard-1-triste':(249,290,186),'renard-2':(230,274,152),'renard-3':(138,255,136)}
BUSTE=['renard-1-malin','renard-1-surprise','renard-1-boude','renard-1-joie','renard-1-triste','loutre-1-joie','loutre-1-triste','ours-1-joie','ours-1-triste']
from tetes_px import T as NT
T.update(NT)
for n in NT:
    esp=n.split('-')[0]
    if n.count('-')==2 and (esp in ('chouette','dragonperle','elephant','singe','koala') and n not in ('dragonperle-1-boude','elephant-1-boude')): BUSTE.append(n)
BUSTE.append('faon-1-triste')
BUSTE+=['lion-1-joie','lion-1-triste','lion-1-boude','fennec-1-joie','fennec-1-triste','fennec-1-surprise','tortueninja-1-joie','tortueninja-1-surprise','aigle-1-surprise']
HAUT={'1':93,'2':100,'3':102}; tot=0; L=[]
for n in sorted(T):
    im=Image.open(f'coupe/{n}.png'); w,h=im.size; cx,cy,r=T[n]
    if n in BUSTE: k=min(104/w,104/h); y=120-h*k
    else: k=min(HAUT[n.split('-')[1]]/h,112/w); y=108-h*k
    x=60-w*k/2; x+=max(min((60-(x+cx*k))*.5,x-3),-(x-3)) if x>3 else 0   # tête ramenée vers le centre quand il y a la place
    q=min(1,640/max(w,h)); im.resize((round(w*q),round(h*q)),Image.LANCZOS).save(O+n+'.webp',quality=86,method=6)
    s=os.path.getsize(O+n+'.webp'); tot+=s
    v=[x,y,w*k,h*k,x+cx*k,y+cy*k,r*k]; L.append(f'  "{n}": ['+', '.join('%g'%round(a,1) for a in v)+']')
json.dump([n+'.webp' for n in sorted(T)],open(O+'list.json','w'))
print(',\n'.join(L)); print(tot//1024,'Ko')
open('table.txt','w').write(',\n'.join(L))
