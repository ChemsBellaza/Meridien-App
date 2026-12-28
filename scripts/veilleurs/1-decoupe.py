# Découpe des planches approuvées : une créature par fichier, fond transparent. Aucune retouche du dessin.
import sys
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
# 22 déc. au soir : paon, faon, chouette, aigle des vents, dragon. Âge 1 = portrait (sauf paon et dragon : planche d'évolution).
NEUFS={'paon':(60,73,68,[(0,.245),(.255,.535),(.535,1)],(.355,.68)),
 'faon':(75,70,62,[(0,.315),(.322,.615),(.617,1)],(.345,.685)),
 'chouette':(76,71,64,[(0,.275),(.29,.528),(.535,1)],(.34,.672)),
 'aigleair':(77,72,66,[(0,.277),(.278,.565),(.48,1)],(.345,.668)),
 'dragonperle':(74,69,None,[(0,.29),(.3,.598),(.61,1)],(.335,.668))}
EFFACE={'aigleair-3':[(0,.47,.567,1)],'aigleair-2':[(0,0,1,.33),(.48,0,1,.5)]}
NEUFS.update({
 'elephant':(94,109,104,[(0,.31),(.298,.6),(.6,1)],(0.335, 0.668)),
 'singe':(95,110,105,[(0,.31),(.31,.622),(.624,1)],(0.335, 0.668)),
 'colibri':(96,111,106,[(0,.335),(.335,.645),(.57,1)],(0.335, 0.668)),
 'baleine':(113,108,103,[(0,.29),(.29,.565),(.565,1)],(0.335, 0.668)),
 'araignee':(112,107,None,[(0,.285),(.285,.595),(.59,1)],(0.335, 0.668)),
 'cigale':(119,130,126,[(0,.33),(.33,.66),(.66,1)],(0.335, 0.668)),
 'koala':(121,132,129,[(0,.32),(.33,.595),(.595,1)],(0.335, 0.668))})
# case de la planche d'humeurs (1 à 6) selon la fiche V4.5
CASES={'koala':(4,6,2,5),'cigale':(4,1,5,6)}
# 22 déc., dernier envoi : aigle, panda, lion, fennec, carapin (évolution + humeurs), tigre et luciole (humeurs ; âge 1 = portrait)
DERNIERS={'aigle':(138,143,None,[(0,.3),(.265,.52),(.445,1)],(.335,.668)),
 'panda':(147,142,None,[(0,.305),(.31,.578),(.578,1)],(.335,.668)),
 'lion':(146,141,None,[(0,.298),(.3,.598),(.6,1)],(.335,.668)),
 'fennec':(145,140,None,[(0,.292),(.3,.605),(.594,1)],(.335,.668)),
 'tortueninja':(144,139,None,[(0,.3),(.315,.591),(.591,1)],(.335,.668)),
 'luciole':(120,149,127,[(0,.32),(.33,.65),(.652,1)],(.335,.668)),
 'tigre':(131,148,128,[(0,.33),(.33,.96),(.42,1)],(.335,.668))}
NEUFS.update(DERNIERS)
CASES.update({'tigre':(4,3,2,5),'luciole':(4,5,2,None),'lion':(2,3,None,5)})
for k,(e,h,p,cols,(a,b)) in NEUFS.items():
    for i,(x0,x1) in enumerate(cols): jobs.append((f'{k}-{i+1}',p,0,1,0,1) if i==0 and p else (f'{k}-{i+1}',e,x0,x1,0,1))
    for m,c in zip(('joie','triste','surprise','boude'),CASES.get(k,(2,3,4,5))):
        if c is None: continue
        col,lig=(c-1)%3,(c-1)//3
        if k=='koala' and c==4: a2=.365
        else: a2=a
        jobs.append((f'{k}-1-{m}',h,(0,a2,b)[col],(a2,b,1)[col],(0,.495)[lig],(.505,1)[lig]))
# face des planches face/profil/dos quand le portrait ne convient pas (huppe, fil)
for nom,n,x0,x1 in [('dragonperle-1',97,.03,.34),('araignee-1',137,.04,.345)]:
    jobs=[j for j in jobs if j[0]!=nom]+[(nom,n,x0,x1,0,1)]
for k in ('chouette','dragonperle','elephant'): BUSTES|={f'{k}-1-{m}' for m in ('joie','triste','surprise','boude')}
for k in ('singe','koala'): BUSTES|={f'{k}-1-{m}' for m in ('joie','triste','surprise','boude')}
BUSTES|={'faon-1-triste'}; BUSTES-={'dragonperle-1-boude','elephant-1-boude'}
NOUVEAUX=set(NEUFS)
for nom,y0,y1 in [('tigre-2',0,.66),('tigre-3',.39,1)]:
    jobs=[(j[0],j[1],j[2],j[3],y0,y1) if j[0]==nom else j for j in jobs]
BUSTES|={'lion-1-joie','lion-1-triste','lion-1-boude','fennec-1-joie','fennec-1-triste','fennec-1-surprise','tortueninja-1-joie','tortueninja-1-surprise','aigle-1-surprise'}
VIDES|={'cigale-1-triste','cigale-1-surprise','koala-3','araignee-2','araignee-3','araignee-1-triste','singe-3','chouette-2','paon-2'}  # trous à laisser transparents, au cas par cas
EFFACE['colibri-2']=[(.56,0,1,.305)]; EFFACE['colibri-3']=[(0,.31,.645,1)]
PAPIER={'paon-3':28,'paon-1-joie':14,'araignee-3':14}  # plumage trop fin pour rembg : on ajoute tout ce qui n'est pas du papier
REMPLIR={'dragonperle-1':[(.54,.64,.16,.13),(.54,.83,.17,.12)],'faon-1-joie':[(.61,.80,.13,.17)],
    'koala-1-triste':[(.6,.95,.2,.1)],'koala-1-surprise':[(.5,.92,.23,.14)]}
VIDER={'araignee-3':[(.1,.72,.86,.95)]}
EFFACE['aigle-2']=[(.455,0,1,.43)]; EFFACE['aigle-3']=[(.4,.5,.53,1),(.4,.35,.465,.5)]
EFFACE['fennec-2']=[(.596,0,.62,.4)]; EFFACE['fennec-3']=[(.585,.45,.61,1)]
PAPIER.update({'tigre-1':10,'tigre-2':10,'tigre-3':10})  # les ombres claires font partie du dessin
ENTRE=[(0,620),(640,600),(850,540),(950,465),(1060,450),(1200,440),(1300,400),(1330,355),(1600,350)]  # sur la planche 131 ramenée à 1600 x 900
CONTOUR={'tigre-2':ENTRE+[(1600,0),(0,0)],'tigre-3':ENTRE+[(1600,900),(0,900)]}
VIDES|={'tigre-1','tigre-2','tigre-3','luciole-1','lion-3'}
PAPIER['lion-3']=14
OPAQUE={'luciole-1-surprise':[(.79,.03,.87,.1)]}  # perle d'antenne perdue
CREUX={'tigre-1','tigre-2','tigre-3','lion-3'}  # papier enfermé entre les pattes et les ombres
CERNE={'tortueninja-1-triste'}  # volutes : tout ce que le trait entoure est plein
TRANSPARENT={'aigle-1':[(.5,0,.75,.2)]}  # creux de la mèche, resté gris à moitié
for nom,n,x0,x1,y0,y1 in jobs:
    if len(sys.argv)>1 and nom not in sys.argv[1:]: continue
    im=Image.open(f'src/{n}.jpg').convert('RGB'); W,H=im.size
    im=im.crop((int(x0*W),int(y0*H),int(x1*W),int(y1*H)))
    if nom in EFFACE: # voisin qui déborde dans le cadre : remis à la couleur du papier
        T=np.asarray(Image.open(f'src/{n}.jpg').convert('RGB')).copy(); c=np.median(T[:12].reshape(-1,3),0).astype('uint8')
        for u0,v0,u1,v1 in EFFACE[nom]: T[int(v0*H):int(v1*H),int(u0*W):int(u1*W)]=c
        im=Image.fromarray(T).crop((int(x0*W),int(y0*H),int(x1*W),int(y1*H)))
    if nom in CONTOUR:
        from PIL import ImageDraw
        m=Image.new('L',(W,H),0); ImageDraw.Draw(m).polygon([(u*W/1600,v*H/900) for u,v in CONTOUR[nom]],fill=255)
        T=Image.open(f'src/{n}.jpg').convert('RGB'); c=tuple(int(x) for x in np.median(np.asarray(T)[:12].reshape(-1,3),0))
        im=Image.composite(T,Image.new('RGB',(W,H),c),m).crop((int(x0*W),int(y0*H),int(x1*W),int(y1*H)))
    I=np.asarray(im).astype(float)
    a=np.asarray(remove(im,session=S,only_mask=True)).astype(float)/255
    a[a<.06]=0
    papier=np.median(I[:12].reshape(-1,3),0); h,w=a.shape
    if nom in PAPIER:
        e=nd.gaussian_filter(np.abs(I-papier).max(2),1); lb,k=nd.label(e<PAPIER[nom])
        bord=np.unique(np.concatenate([lb[0],lb[-1],lb[:,0],lb[:,-1]])); plume=~np.isin(lb,bord[bord>0])
        lb,k=nd.label((plume if nom=='araignee-3' else nd.binary_opening(plume,iterations=2))); t=nd.sum(plume,lb,range(1,k+1)); g=np.clip(nd.gaussian_filter(nd.binary_erosion(lb==np.argmax(t)+1,iterations=3).astype(float),{'baleine-3':22,'paon-3':9}.get(nom,5))*1.15,0,1)
        if nom=='baleine-3': g[int(.5*h):]=0
        a=np.maximum(a,g)
    if nom=='baleine-3': # lueur du jet : fondu en ellipse, sans bord net
        Y,X=np.mgrid[0:h,0:w]; dist=np.hypot((X/w-.333)/.19,(Y/h-.26)/.17)
        a=np.maximum(a,np.clip((1.15-dist)/.5,0,1))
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
            if z.sum()>250 and np.abs(I[z].mean(0)-papier).max()<(14 if nom.split('-')[0] in NOUVEAUX else 9): garde|=nd.binary_dilation(z,iterations=5)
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
    if nom in REMPLIR or nom in VIDER: # retouches repérées à l'œil, en fractions du cadre découpé
        ys,xs=np.where(a>.25); x0_,x1_,y0_,y1_=xs.min(),xs.max(),ys.min(),ys.max()
        Y,X=np.mgrid[0:h,0:w]; fx=(X-x0_)/(x1_-x0_); fy=(Y-y0_)/(y1_-y0_)
        for cx,cy,rx,ry in REMPLIR.get(nom,[]):
            z=(((fx-cx)/rx)**2+((fy-cy)/ry)**2<1)&(a<.97)&(Y<=y1_)
            F[z]=I[z]; a[z]=1
        for u0,v0,u1,v1 in VIDER.get(nom,[]):
            z=(fx>u0)&(fx<u1)&(fy>v0)&(fy<v1)&(np.abs(I-papier).max(2)<10); a[z]=0
    if nom in TRANSPARENT:
        ys,xs=np.where(a>.25); Y,X=np.mgrid[0:h,0:w]; fx=(X-xs.min())/np.ptp(xs); fy=(Y-ys.min())/np.ptp(ys)
        for u0,v0,u1,v1 in TRANSPARENT[nom]: a[(fx>u0)&(fx<u1)&(fy>v0)&(fy<v1)&(a<.75)]=0
    a0=a.copy()
    if nom in CERNE: a=np.maximum(a,nd.gaussian_filter(nd.binary_opening(nd.binary_fill_holes(nd.binary_closing(np.abs(I-papier).max(2)>12,iterations=4)),iterations=1).astype(float),1.5))
    if nom in OPAQUE:
        ys,xs=np.where(a>.25); Y,X=np.mgrid[0:h,0:w]; fx=(X-xs.min())/np.ptp(xs); fy=(Y-ys.min())/np.ptp(ys)
        for u0,v0,u1,v1 in OPAQUE[nom]: a[(fx>u0)&(fx<u1)&(fy>v0)&(fy<v1)&(np.abs(I-papier).max(2)>20)]=1
    F[a>a0+.2]=I[a>a0+.2]  # pixels rendus au dessin : leur vraie couleur
    if nom in CREUX:
        d_=nd.gaussian_filter(np.abs(I-papier).max(2),1); lb,k=nd.label(d_<11)
        for j,boite in enumerate(nd.find_objects(lb)):
            z=lb[boite]==j+1
            if z.sum()>500 and d_[boite][z].mean()<7: a[boite][z]=0
    r=Image.fromarray(np.dstack([F,a*255]).astype('uint8'),'RGBA')
    lab,m=nd.label(a>.25); t=nd.sum(np.ones_like(a),lab,range(1,m+1)); g=np.argmax(t)+1
    bb=Image.fromarray(((a>.25)*255).astype('uint8')).getbbox()
    r=r.crop(bb); r.save(f'coupe/{nom}.png'); print(nom,r.size)
