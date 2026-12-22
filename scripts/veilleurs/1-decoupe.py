# Découpe des planches approuvées : une créature par fichier, fond transparent. Aucune retouche du dessin.
import os; os.environ.setdefault('U2NET_HOME', os.path.abspath('modeles'))
import numpy as np
from PIL import Image
from scipy import ndimage as nd
from rembg import remove, new_session
S=new_session('isnet-general-use')
EVO={'renard':(34,.30,.605),'loutre':(35,.29,.595),'lapin':(36,.30,.605),'ours':(37,.29,.551)}
HUM={'renard':(39,.36,.675),'loutre':(40,.35,.69),'lapin':(41,.365,.67),'ours':(32,.35,.655)}
VIDES={'renard-1-joie','loutre-2','loutre-1-joie'}; FERME={'lapin-3':6,'loutre-1-triste':12}
BUSTES={'renard-1-joie','renard-1-triste','loutre-1-joie','loutre-1-triste','ours-1-joie','ours-1-triste'}
jobs=[]
for k,(n,a,b) in EVO.items():
    for i,(x0,x1) in enumerate([(0,a),(a,b),(b,1)]): jobs.append((f'{k}-{i+1}',n,x0,x1,0,1))
for k,(n,a,b) in HUM.items():
    jobs+= [(f'{k}-1-joie',n,a,b,0,.51),(f'{k}-1-triste',n,b,1,0,.51)]
jobs+=[('tortue-1',56,0,1,0,1),('tortue-2',54,.325,.585,0,1),('tortue-3',54,.6,1,0,1),('tortue-1-joie',55,.355,.645,0,.51),('tortue-1-triste',55,.66,1,0,.51)]
jobs+=[('renard-1-malin',39,0,.36,0,.51),('renard-1-surprise',39,0,.35,.51,1),('renard-1-boude',39,.36,.652,.51,1),('renard-1-dodo',39,.652,1,.51,1)]
BUSTES|={'renard-1-malin','renard-1-surprise','renard-1-boude'}
import sys
for nom,n,x0,x1,y0,y1 in jobs:
    if len(sys.argv)>1 and nom not in sys.argv[1:]: continue
    im=Image.open(f'src/{n}.jpg').convert('RGB'); W,H=im.size
    im=im.crop((int(x0*W),int(y0*H),int(x1*W),int(y1*H)))
    I=np.asarray(im).astype(float)
    a=np.asarray(remove(im,session=S,only_mask=True)).astype(float)/255
    a[a<.06]=0
    papier=np.median(I[:12].reshape(-1,3),0); h,w=a.shape
    buste=nom in BUSTES; f=a>.5
    if nom in FERME: f=nd.binary_closing(np.pad(f,20),iterations=FERME[nom])[20:-20,20:-20]
    if buste: # buste coupé en bas dans la planche : on ferme le bas avant de reboucher
        ys=np.where(f.any(1))[0]; bas=ys[-1]; bande=f[bas-60:bas-30]; xs=np.where(bande.any(0))[0]
        q=f.copy(); q[bas-16,xs[0]:xs[-1]]=True; q[bas-14:]=False
        f=nd.binary_fill_holes(q); a[bas-15:]=0
        # bord inférieur net : il sera posé contre le bas de la vignette
    plein=nd.binary_fill_holes(f); lab,m=nd.label(plein&(a<.55)); garde=np.zeros_like(plein)
    if nom in VIDES:
        for j in range(1,m+1):
            z=lab==j
            if z.sum()>250 and np.abs(I[z].mean(0)-papier).max()<9: garde|=nd.binary_dilation(z,iterations=5)
    dedans=nd.binary_erosion(plein,iterations=3,border_value=1) if not buste else nd.binary_erosion(np.vstack([plein[:bas-15],np.repeat(plein[bas-17:bas-16],h-bas+15,0)]),iterations=3)&(np.arange(h)[:,None]<bas-15)
    a[dedans&~garde]=1
    # liseré : pixels couleur papier, en contact avec le dehors, sur quelques pixels de profondeur
    ecart=np.abs(I-papier).max(2); dehors=a<.1; seuil=30 if nom[:5]=='lapin' and nom[6:] in '123' else 16
    if buste: ecart[bas-70:]=99
    n=nd.binary_dilation(dehors,iterations=16 if nom[:5]=='lapin' else 9,mask=dehors|(ecart<seuil)); a[n]=0
    if seuil==30: # miettes isolées après le liseré
        lb,k=nd.label(a>.1); t=nd.sum(a>.1,lb,range(1,k+1)); a[np.isin(lb,[i+1 for i in range(k) if t[i]<60])]=0
    if nom.startswith('ours') and not buste: # reste de sol clair sous les pattes
        sol=(I.min(2)>150)&(I.max(2)-I.min(2)<75)&(np.arange(h)[:,None]>np.where((a>.5).any(1))[0][-1]-60)
        a[nd.binary_dilation(a<.1,iterations=80,mask=(a<.1)|sol)]=0
        a=np.minimum(a,nd.gaussian_filter((nd.binary_opening(a>.5,iterations=3)|(np.arange(h)[:,None]<h*.6)).astype(float),1)*1.3)
    # la teinte du papier sort des bords
    aa=np.clip(a,.12,1)[...,None]; F=np.clip((I-(1-aa)*papier)/aa,0,255)
    if nom=='loutre-1-triste': # ventre ouvert en bas : opaque d'un bras a l'autre
        for y in range(bas-125,bas): 
            xs=np.where(a[y]>.8)[0]
            if len(xs): a[y,xs[0]:xs[-1]]=1; F[y,xs[0]+4:xs[-1]-4]=I[y,xs[0]+4:xs[-1]-4]
    if buste: a[bas-24:]=0
    r=Image.fromarray(np.dstack([F,a*255]).astype('uint8'),'RGBA')
    lab,m=nd.label(a>.25); t=nd.sum(np.ones_like(a),lab,range(1,m+1)); g=np.argmax(t)+1
    bb=Image.fromarray(((a>.25)*255).astype('uint8')).getbbox()
    r=r.crop(bb); r.save(f'coupe/{nom}.png'); print(nom,r.size)
