"""от симуляциясын жұмсарту: тік созылу + жылы өзек"""
import glob,numpy as np;from PIL import Image;from scipy.ndimage import gaussian_filter as G;from multiprocessing import Pool
def one(p):
    a=np.array(Image.open(p).convert('L')).astype(np.float32)/255
    b=.48*G(a,(7,1.8))+.40*G(a,(24,6))+.36*G(a,(60,20));b=np.clip(b,0,1)**1.12
    Image.fromarray((b*255).astype(np.uint8)).save(p.replace('fire_raw','fire'))
if __name__=='__main__':
    with Pool(4) as P:P.map(one,sorted(glob.glob('sim/fire_raw/*.png')))
