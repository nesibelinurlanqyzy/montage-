"""BURGER NA ABAYA белгісі: қаптамадағы түпнұсқа бойынша вектормен қайта сызылған"""
import cairo,math,sys
BR=(.235,.135,.085);CR=(.985,.955,.90);YE=(.985,.745,.10)
def glyph(c,ch):
    """қаптамадағы қаріп: тар, жұмыр бұрышты гротеск; A — доға тәрізді. Биіктік 1, сызық .2"""
    W=.60;r=.20;h=.1;L,R,T,B=h,W-h,-1+h,-h
    def p(*q):
        c.move_to(*q[0]);[c.line_to(*x) for x in q[1:]]
    if ch=='B':
        c.move_to(L,B);c.line_to(L,T);c.line_to(R-r+.02,T);c.arc(R-r+.02,T+.19,.19,-math.pi/2,math.pi/2);c.line_to(L,T+.38);c.move_to(R-r,T+.38);c.arc(R-.21,B-.21,.21,-math.pi/2,math.pi/2);c.line_to(L,B)
    elif ch=='U': c.move_to(L,-1);c.line_to(L,B-r);c.arc_negative(L+r,B-r,r,math.pi,math.pi/2);c.arc_negative(R-r,B-r,r,math.pi/2,0);c.line_to(R,-1)
    elif ch=='R': c.move_to(L,0);c.line_to(L,T);c.line_to(R-r,T);c.arc(R-r,T+r+.01,r,-math.pi/2,math.pi/2);c.line_to(L,T+.42);p((R-r-.02,T+.42),(R,0))
    elif ch=='G':
        c.move_to(R,T+.24);c.line_to(R,T+r);c.arc_negative(R-r,T+r,r,0,-math.pi/2);c.arc_negative(L+r,T+r,r,-math.pi/2,-math.pi);c.line_to(L,B-r);c.arc_negative(L+r,B-r,r,math.pi,math.pi/2);c.arc_negative(R-r,B-r,r,math.pi/2,0);c.line_to(R,-.50);c.line_to(R-.22,-.50)
    elif ch=='E': p((R+.06,T),(L,T),(L,B),(R+.06,B));p((L,-.5),(R,-.5))
    elif ch=='N': p((L,0),(L,-1));p((R,0),(R,-1));p((L+.01,-.86),(R-.01,-.14))
    elif ch=='A': c.move_to(L,0);c.line_to(L,T+r);c.arc(L+r,T+r,r,math.pi,1.5*math.pi);c.arc(R-r,T+r,r,-math.pi/2,0);c.line_to(R,0);p((L,-.36),(R,-.36))
    elif ch=='Y': p((L-.02,-1),(L-.02,-.70),(W/2,-.42),(R+.02,-.70),(R+.02,-1));p((W/2,-.42),(W/2,0))
def badge(c,S):
    c.save();c.scale(S/2,S/2);c.translate(1,1);c.set_line_join(cairo.LINE_JOIN_ROUND)
    c.arc(0,0,.985,0,7);c.set_source_rgb(*BR);c.fill();c.arc(0,0,.915,0,7);c.set_source_rgb(*CR);c.fill();c.arc(0,0,.515,0,7);c.set_source_rgb(*YE);c.fill()
    # айналма жазу: екі рет, арасында сары ромб
    txt='BURGER NA ABAYA';H=.172;R=.640;adv=dict((k,.60) for k in 'BURGENAY');gap=.145;sp=.36
    w=sum((adv[x]+gap) if x!=' ' else sp for x in txt)*H-gap*H;per=math.pi*R
    for k in range(2):
        a=-math.pi/2+k*math.pi-w/2/R+math.radians(-0)
        for x in txt:
            if x==' ': a+=sp*H/R;continue
            aw=adv[x]*H/R;c.save();c.rotate(a+aw/2+math.pi/2);c.translate(-adv[x]*H/2,-R);c.scale(H,H);c.new_path();glyph(c,x);c.set_line_width(.185);c.set_line_cap(cairo.LINE_CAP_BUTT);c.set_line_join(cairo.LINE_JOIN_MITER);c.set_source_rgb(*BR);c.stroke();c.restore();a+=(adv[x]+gap)*H/R
        c.save();c.rotate(k*math.pi);c.translate(R+H/2,0);c.rotate(math.pi/4);c.rectangle(-.026,-.026,.052,.052);c.set_source_rgb(*YE);c.fill();c.restore()
    # бургер белгішесі
    lw=.030;c.set_line_width(lw);c.set_line_cap(cairo.LINE_CAP_ROUND);c.set_line_join(cairo.LINE_JOIN_ROUND)
    def bun():
        c.new_path();c.move_to(-.345,-.035);c.curve_to(-.40,-.22,-.22,-.335,0,-.335);c.curve_to(.22,-.335,.40,-.22,.345,-.035);c.close_path()
    def bot():
        c.new_path();c.move_to(-.335,.135);c.curve_to(-.375,.25,-.30,.285,-.20,.285);c.line_to(.20,.285);c.curve_to(.32,.285,.385,.25,.335,.105);c.curve_to(.2,.16,-.2,.17,-.335,.135);c.close_path()
    for f in(bun,bot): f();c.set_source_rgb(*CR);c.fill_preserve();c.set_source_rgb(*BR);c.stroke()
    c.new_path();c.move_to(-.36,-.03);c.line_to(.36,-.03);c.curve_to(.405,0,.395,.05,.365,.06);c.curve_to(.34,.09,.30,.07,.29,.05);c.line_to(-.30,.05);c.curve_to(-.40,.06,-.40,0,-.36,-.03);c.close_path();c.set_source_rgb(*YE);c.fill_preserve();c.set_source_rgb(*BR);c.stroke()
    c.new_path();c.move_to(-.345,.055);c.curve_to(-.27,.06,-.24,.10,-.20,.10);c.curve_to(-.16,.10,-.15,.16,-.10,.165);c.curve_to(-.04,.165,-.03,.105,.02,.105);c.curve_to(.08,.105,.10,.13,.15,.10);c.curve_to(.17,.09,.19,.09,.20,.05);c.close_path();c.set_source_rgb(*BR);c.fill_preserve();c.stroke()
    c.new_path();c.move_to(.205,.04);c.line_to(.205,.13);c.curve_to(.21,.175,.265,.175,.27,.13);c.line_to(.27,.04);c.close_path();c.set_source_rgb(*YE);c.fill_preserve();c.set_source_rgb(*BR);c.set_line_width(.022);c.stroke()
    for x,y in((-.20,-.20),(-.155,-.245),(-.13,-.19),(-.175,-.15),(-.225,-.145)): c.arc(x,y,.0105,0,7);c.fill()
    c.restore()
if __name__=='__main__':
    N=1400;s=cairo.ImageSurface(cairo.FORMAT_ARGB32,N,N);badge(cairo.Context(s),N);s.write_to_png('tex/logo.png')
