# pip install matplotlib
import json,urllib.request as u,numpy as np,matplotlib.pyplot as plt
from matplotlib.path import Path
from matplotlib.animation import FuncAnimation as A
g=json.load(u.urlopen("https://raw.githubusercontent.com/johan/world.geo.json/master/countries/KAZ.geo.json"))
x,y=np.meshgrid(np.arange(46,88,.37),np.arange(40,56,.25))
p=np.c_[x.ravel(),y.ravel()]
p=p[Path(g["features"][0]["geometry"]["coordinates"][0]).contains_points(p)]
q=(p-[68,48.5])*[.67,1];r=np.hypot(*q.T)
o=(r<1.5)|(r>1.8)&(r<2.6)&(np.cos(32*np.arctan2(*q.T))>.3)
s=np.random.rand(len(p),2)*[46,50]+[44,22]
f=plt.figure(figsize=(9,16),facecolor="k");ax=f.add_axes([0,0,1,1])
ax.set(xlim=(44,90),ylim=(21,75));ax.axis("off")
d=ax.scatter(*s.T,22,np.where(o[:,None],[1,.8,.2],[0,.67,.76]),marker="s")
t=ax.text(67,36,"ТӘУЕЛСІЗДІККЕ 35 ЖЫЛ",c="gold",ha="center",size=30,alpha=0)
def go(i):
 e=1-(1-min(i/60,1))**3;d.set_offsets(s+(p-s)*e);t.set_alpha(min(i/20-3,1)*(i>60))
A(f,go,120).save("kz35.mp4",fps=30)
