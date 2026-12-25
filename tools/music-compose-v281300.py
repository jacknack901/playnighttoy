"""頑夜村背景音樂 v28.13.00，只在製作時用。原創曲，輸出 MIDI；用 GeneralUser GS 音色庫合成後轉 mp3。
每首排兩遍，取第二遍當循環段，所以接點前後的殘響是連續的。用法：python3 music-compose-v281300.py 輸出資料夾"""
import mido,sys,random,json,re
N=dict(c=0,d=2,e=4,f=5,g=7,a=9,b=11)
def pit(s):
    m=re.match(r'([a-g])([#b]?)(\d)$',s);return 12*(int(m[3])+1)+N[m[1]]+{'#':1,'b':-1,'':0}[m[2]]
Q={'':[0,4,7],'m':[0,3,7],'7':[0,4,7,10],'M7':[0,4,7,11],'m7':[0,3,7,10],'sus':[0,5,7],'add':[0,4,7,14]}
def ch(s):
    m=re.match(r'([A-G][#b]?)(m7|M7|sus|add|m|7)?(?:/([A-G][#b]?))?$',s);f=lambda x:N[x[0].lower()]+{'#':1,'b':-1}.get(x[1:],0)
    return f(m[1]),Q[m[2] or ''],f(m[3]) if m[3] else f(m[1])
def near(r,ivs,c):   # 和弦音排在 c 附近
    o=[]
    for i in ivs:
        p=(r+i)%12
        while p<c-6:p+=12
        o.append(p)
    return sorted(o)
SONG={
'town':dict(bpm=108,bar=8,form='AABA',ch=dict(
  A='C G/B Am7 Em7 F C/E Dm7 G',A2='C G/B Am7 Em7 F G C C',B='FM7 G Em7 Am7 Dm7 G C C7',B2='FM7 G E7 Am7 Dm7 F G Gsus'),
  me=dict(A='e5 2 g5 2 c6 3 b5 1|b5 2 a5 1 g5 1 d5 4|c5 1 d5 1 e5 2 g5 3 e5 1|d5 2 b4 2 e5 4|f5 2 e5 1 f5 1 a5 2 c6 2|g5 3 e5 1 c5 4|d5 1 e5 1 f5 2 a5 2 g5 1 f5 1|g5 6 g5 1 f5 1',
  A2='e5 2 g5 2 c6 3 d6 1|d6 2 b5 1 g5 1 d5 4|c5 1 d5 1 e5 2 g5 3 a5 1|b5 2 g5 2 e5 4|a5 2 g5 1 a5 1 c6 2 a5 2|b5 2 a5 1 b5 1 d6 2 b5 2|c6 6 g5 1 e5 1|c5 6 - 2',
  B='a5 3 c6 1 e6 2 c6 2|d6 2 b5 2 g5 4|g5 3 b5 1 d6 2 b5 2|c6 3 b5 1 a5 4|f5 2 a5 2 d6 2 c6 1 a5 1|b5 2 c6 1 b5 1 g5 2 d5 2|e5 3 g5 1 c6 2 g5 2|bb5 4 a5 2 g5 2',
  B2='a5 3 c6 1 e6 2 c6 2|d6 2 b5 2 g5 2 b5 2|e6 2 d6 1 b5 1 g#5 2 b5 2|c6 3 b5 1 a5 2 e5 2|f5 2 a5 2 d6 3 c6 1|a5 2 c6 2 f6 2 e6 1 c6 1|d6 6 c6 1 b5 1|g5 4 - 4'),
  order=['A','A2','B','B2'],lead=[(73,92),(73,92),(68,84),(73,92),(73,94),(73,96)],dbl=[None,9,None,48,9,9],arp=25,pad=48,bass=32,drum='soft'),
'field':dict(bpm=126,bar=8,ch=dict(
  A='D A/C# Bm7 F#m G D/F# Em7 A',A2='D A/C# Bm7 F#m G A D D',B='Bm G A D Bm G Em7 A',B2='G A F#m Bm7 Em7 G Asus A'),
  me=dict(A='d5 3 a5 1 a5 2 b5 1 a5 1|e5 3 f#5 1 g5 2 e5 2|f#5 3 b5 1 d6 2 c#6 1 b5 1|a5 6 f#5 2|b5 3 a5 1 g5 2 b5 2|a5 3 f#5 1 d5 2 f#5 2|g5 2 f#5 1 e5 1 b5 2 g5 2|a5 6 - 2',
  A2='d5 3 a5 1 a5 2 b5 1 a5 1|e5 3 f#5 1 g5 2 a5 2|f#5 3 b5 1 d6 2 e6 1 d6 1|c#6 4 a5 4|b5 2 d6 2 g5 2 b5 2|c#6 2 b5 1 c#6 1 e6 2 c#6 2|d6 6 a5 2|d6 4 - 4',
  B='f#5 2 b5 2 d6 3 c#6 1|b5 3 a5 1 g5 4|a5 2 c#6 2 e6 3 d6 1|d6 2 a5 2 f#5 4|f#5 2 b5 2 d6 3 e6 1|d6 2 b5 2 g5 2 b5 2|g5 1 a5 1 b5 2 e6 2 d6 2|c#6 6 - 2',
  B2='b5 3 d6 1 g6 3 f#6 1|e6 2 c#6 2 a5 4|a5 2 c#6 2 f#6 3 e6 1|d6 3 c#6 1 b5 4|g5 2 b5 2 e6 2 d6 2|b5 2 d6 2 g6 2 f#6 1 d6 1|e6 6 d6 2|c#6 4 e6 4'),
  order=['A','A2','B','B2'],lead=[(68,88),(73,94),(60,92),(48,104),(73,96),(56,84)],dbl=[None,48,48,60,48,48],arp=46,pad=48,bass=43,drum='march'),
'pond':dict(bpm=92,bar=6,ch=dict(A='FM7 C/E Dm7 Am7 Bb F/A Gm7 C',A2='FM7 C/E Dm7 Am7 Bb C F F',B='Bb C Am7 Dm7 Gm7 C F F7',B2='Bb C A7 Dm7 Gm7 Bb C C7'),
  me=dict(A='c6 3 a5 2 f5 1|g5 4 e5 2|f5 2 a5 2 d6 2|c6 6|d6 3 c6 1 bb5 2|a5 4 f5 2|g5 2 bb5 2 d6 2|c6 6',A2='c6 3 a5 2 f5 1|g5 4 c6 2|a5 2 d6 2 f6 2|e6 4 c6 2|d6 3 c6 1 bb5 2|g5 2 bb5 2 e5 2|f5 6|- 6',
  B='d6 2 f6 2 d6 2|e6 4 c6 2|c6 2 e6 2 a5 2|f5 4 a5 2|bb5 2 d6 2 g5 2|c6 4 bb5 2|a5 6|a5 2 c6 2 eb6 2',B2='d6 2 f6 2 d6 2|e6 4 g6 2|g6 2 e6 2 c#6 2|d6 4 a5 2|bb5 2 a5 2 g5 2|d6 4 bb5 2|c6 6|- 6'),
  order=['A','A2','B','B2'],lead=[(75,92),(75,92),(68,84),(75,94),(8,104),(75,92)],dbl=[None,11,None,11,75,11],arp=24,pad=49,bass=32,drum=None),
'temple':dict(bpm=74,bar=8,ch=dict(A='Am7 Fadd G Em7 Am7 Fadd Dm7 Esus',B='F G Em7 Am7 Dm7 F Esus Am'),
  me=dict(A='a4 2 c5 1 d5 1 e5 4|g5 2 e5 2 c5 4|d5 2 e5 1 g5 1 d5 4|b4 3 d5 1 e5 4|a5 3 g5 1 e5 2 d5 2|c5 2 d5 2 a4 4|d5 2 e5 1 d5 1 a4 2 d5 2|e5 6 - 2',
  B='c6 3 a5 1 g5 2 a5 2|b5 2 g5 2 d5 4|e5 2 g5 2 b5 3 a5 1|a5 6 - 2|d6 3 c6 1 a5 2 g5 2|a5 2 g5 1 e5 1 c5 4|e5 2 d5 1 e5 1 b4 4|a4 6 - 2'),
  order=['A','B'],lead=[(107,100),(77,88)],dbl=[None,107],arp=46,pad=49,bass=43,drum=None),
'battle':dict(bpm=148,bar=8,ch=dict(A='Em Em C D Em Em C B7',A2='Em G C D Am C B7 B7',B='C D Bm Em C D Em Em',B2='Am D G C Am F# B7 B7'),
  me=dict(A='e5 2 g5 1 b5 2 a5 1 g5 1 f#5 1|e5 3 b4 1 e5 2 f#5 2|g5 2 e5 1 g5 2 c6 1 b5 1 g5 1|a5 3 f#5 1 d5 2 f#5 2|e5 2 g5 1 b5 2 a5 1 g5 1 f#5 1|e5 2 b5 2 e6 3 d6 1|c6 2 b5 1 c6 2 g5 1 a5 1 c6 1|b5 6 - 2',
  A2='e5 2 g5 1 b5 2 a5 1 g5 1 f#5 1|g5 3 b5 1 d6 2 b5 2|c6 2 b5 1 c6 2 e6 1 d6 1 c6 1|d6 3 a5 1 f#5 2 a5 2|c6 2 a5 1 c6 2 e6 1 d6 1 c6 1|e6 3 c6 1 g5 2 e6 2|d#6 3 b5 1 f#5 2 a5 2|b5 4 b5 1 c6 1 d6 1 d#6 1',
  B='e6 4 g6 2 e6 2|f#6 3 e6 1 d6 2 a5 2|d6 3 c#6 1 b5 2 f#5 2|g5 4 b5 4|e6 4 g6 2 c6 2|a6 3 g6 1 f#6 2 d6 2|e6 6 b5 2|e6 4 - 4',
  B2='c6 3 e6 1 a6 2 e6 2|d6 3 f#6 1 a6 2 f#6 2|b5 3 d6 1 g6 2 d6 2|e6 3 d6 1 c6 2 g5 2|a5 2 c6 2 e6 2 a6 2|f#6 3 e6 1 c#6 2 a#5 2|b5 2 d#6 2 f#6 2 a6 2|b6 4 b5 1 b5 1 b5 1 b5 1'),
  order=['A','A2','B','B2'],lead=[(48,108),(56,96),(60,104),(48,110)],dbl=[56,48,48,56],arp=29,pad=48,bass=33,drum='rock')}
def build(k,out):
    s=SONG[k];random.seed(7);T=480;E=T//2;ev=[];bar=s['bar'];pos=0
    def note(c,p,t,d,v,hum=7):
        t=max(0,int(t+random.uniform(-hum,hum)));v=max(12,min(122,int(v+random.uniform(-5,5))));ev.append((t,1,mido.Message('note_on',channel=c,note=p,velocity=v)));ev.append((int(t+max(20,d)),0,mido.Message('note_off',channel=c,note=p,velocity=0)))
    def prog(c,p,t):ev.append((max(0,t-2),0,mido.Message('program_change',channel=c,program=p)))
    def cc(c,n,v,t=0):ev.append((t,0,mido.Message('control_change',channel=c,control=n,value=v)))
    # 頻道：0 主旋律 1 疊音 2 分散和弦 3 墊底弦樂 4 低音 5 鈴聲 6 和弦
    for c,vol,pan,rev in[(0,104,60,62),(1,62,78,70),(2,70,40,55),(3,58,70,80),(4,92,64,20),(5,56,88,90),(6,62,48,45),(9,78,64,35)]:
        cc(c,7,vol);cc(c,10,pan);cc(c,91,rev)
    prog(2,s['arp'],2);prog(3,s['pad'],2);prog(4,s['bass'],2);prog(5,9 if k!='temple' else 14,2);prog(6,0 if k!='battle' else 30,2)
    L=sum(len(s['ch'][o].split()) for o in s['order'])*bar*E
    for rep in(0,1,2):
        random.seed(7)
        for si,o in enumerate(s['order']):
            if rep==2 and si>0:break
            pr,vel=s['lead'][si];prog(0,pr,pos);db=s['dbl'][si]
            if db is not None:prog(1,db,pos)
            bars=[b.strip().split() for b in s['me'][o].split('|')];chs=s['ch'][o].split();assert len(bars)==len(chs),(k,o,len(bars),len(chs))
            for bi,(b,cs) in enumerate(zip(bars,chs)):
                r,iv,bs=ch(cs);t0=pos+bi*bar*E;t=t0;tot=0
                for i in range(0,len(b),2):
                    d=int(b[i+1]);tot+=d
                    if b[i]!='-':
                        p=pit(b[i]);acc=6 if t==t0 else 0;note(0,p,t,d*E*.94,vel+acc)
                        if db is not None:note(1,p+(12 if db in(9,11) else -12 if db in(48,60) and k!='battle' else 0),t,d*E*(.9),vel-22)
                    t+=d*E
                assert tot==bar,(k,o,bi,tot)
                pad=near(r,iv,58);[note(3,p,t0,bar*E*.98,54 if k!='battle' else 66,2) for p in pad]
                low=36+bs if bs<8 else 24+bs
                full=si>0
                if k=='battle':
                    for i in range(8):note(4,low+(12 if i in(3,6) else 0),t0+i*E,E*.8,92 if i%2==0 else 78,2)
                    for i in(0,3,6):[note(6,p-12,t0+i*E,E*1.6,66,3) for p in near(r,[0,7],60)]
                    a=near(r,iv,64);[note(2,a[(i*2)%len(a)],t0+i*E//2,E*.45,44,2) for i in range(16)] if si in(2,3) else None
                elif bar==6:
                    note(4,low+12,t0,E*2.6,80);note(4,low+19 if low+19<60 else low+12,t0+3*E,E*2.4,62) if full else None
                    a=near(r,iv,57);seq=[a[0],a[1],a[2],a[-1]+(0 if len(a)>3 else 12),a[2],a[1]];[note(2,p,t0+i*E,E*1.9,62-(i%3)*5) for i,p in enumerate(seq)]
                elif k=='temple':
                    note(4,low+12,t0,bar*E*.9,62);a=near(r,iv,57);seq=[a[0],a[1],a[2],a[-1]+12,a[2]+12];[note(2,p,t0+i*E,E*3,56-i*3) for i,p in enumerate(seq)]
                    if bi%4==0:note(5,81,t0,E*8,46)
                else:
                    note(4,low+12,t0,E*2.7,86);note(4,low+12+(7 if (low+19)<62 else 0),t0+4*E,E*1.8,74);note(4,low+12,t0+6*E,E*1.4,66) if full else None
                    a=near(r,iv,58);hi=a[-1] if len(a)>3 else a[0]+12;seq=[a[0],a[1],a[2],hi,a[2],hi,a[2],a[1]];[note(2,p,t0+i*E,E*1.7,66-(i%2)*8) for i,p in enumerate(seq)]
                    if k=='town':[note(6,p,t0+j*E,E*1.2,46) for j in(2,6) for p in near(r,iv,64)] if full else None
                    if k=='field' and full:[note(6,p,t0+j*E,E*.8,40) for j in(0,3,6) for p in near(r,iv,60)]
                if k in('town','pond') and bi in(3,7):[note(5,p+24,t0+(bar-4+i)*E,E*2,46) for i,p in enumerate(near(r,iv[:3],60)+[near(r,iv[:1],72)[0]])]
                D=s['drum'];h=lambda n,i,v:note(9,n,t0+i*E,E*.5,v,3)
                if D=='soft' and full:
                    h(36,0,64);h(36,5,46);h(37,4,54);[h(70,i,44 if i%2 else 32) for i in range(8)];h(54,4,34)
                if D=='march':
                    h(36,0,76);h(36,4,60);[h(70,i,40) for i in(1,3,5,7)]
                    if full:h(38,2,46);h(38,6,52);h(38,7,34);h(38,3,28)
                    if bi==7:[note(9,x,t0+(4+i)*E,E,56+i*8,2) for i,x in enumerate((48,47,45,43))]
                    if bi==0 and full:h(49,0,52)
                if D=='rock':
                    for i in(0,3,4):h(36,i,96 if i==0 else 82)
                    h(38,2,96);h(38,6,98);[h(42,i,56 if i%2==0 else 42) for i in range(8)]
                    if bi==0:h(49,0,86)
                    if bi==7:[note(9,x,t0+(8+i)*E//2,E*.5,84+i*3,2) for i,x in enumerate((50,50,48,48,47,47,43,43))]
            pos+=len(chs)*bar*E
    ev.sort(key=lambda e:(e[0],e[1]));m=mido.MidiFile(ticks_per_beat=T);tr=mido.MidiTrack();m.tracks.append(tr);tr.append(mido.MetaMessage('set_tempo',tempo=mido.bpm2tempo(s['bpm'])));now=0
    for t,_,g in ev:tr.append(g.copy(time=t-now));now=t
    m.save(f'{out}/{k}.mid');return L/T*60/s['bpm']
o=sys.argv[1];json.dump({k:round(build(k,o),5) for k in SONG},open(o+'/len.json','w'));print(open(o+'/len.json').read())
