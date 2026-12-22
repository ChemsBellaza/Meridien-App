# tortue : retire l'ombre beige du papier sous la créature (s'arrête au trait d'encre)
import numpy as np; from PIL import Image; from scipy import ndimage as nd
for n,y in (('tortue-1',.87),('tortue-1-joie',.90),('tortue-1-triste',.80),('tortue-3',.92)):
    A=np.asarray(Image.open(f'coupe/{n}.png')).copy(); p=np.pad(A,((8,8),(8,8),(0,0))).astype(float); h,w=p.shape[:2]
    a=p[...,3]; chaud=(p[...,0]-p[...,2]>14)&(p[...,:3].mean(2)>70)&(np.arange(h)[:,None]>h*y)
    dehors=a<26; r=nd.binary_dilation(dehors,iterations=900,mask=dehors|chaud|((a<150)&(np.arange(h)[:,None]>h*y)))
    a[r]=0
    corps=nd.binary_opening(a>100,iterations=2 if w<800 else 5); lb,k=nd.label(corps); t=nd.sum(corps,lb,range(1,k+1)); c=nd.binary_dilation(lb==np.argmax(t)+1,iterations=4 if w<800 else 8)
    a[~c&(np.arange(h)[:,None]>h*y)]=0
    im=Image.fromarray(p.astype('uint8'),'RGBA'); bb=Image.fromarray(((a>60)*255).astype('uint8')).getbbox(); im.crop(bb).save(f'coupe/{n}.png'); print(n,bb,im.crop(bb).size)
