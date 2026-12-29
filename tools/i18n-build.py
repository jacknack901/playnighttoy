"""把翻譯表（一行一句：中文|英文|日文，數字寫 #）轉成 i18n/en.json、i18n/ja.json。
用法：python3 tools/i18n-build.py 表1.txt 表2.txt。表放在 tools/i18n/ 裡。"""
import json,sys,re,glob,os
R=os.path.join(os.path.dirname(__file__),'..');E={};J={};bad=0
for f in sys.argv[1:] or sorted(glob.glob(os.path.join(R,'tools/i18n/*.txt'))):
    for n,l in enumerate(open(f,encoding='utf8'),1):
        l=l.rstrip('\n')
        if not l.strip(): continue
        p=l.split('|')
        if len(p)!=3: print(f,n,l);bad+=1;continue
        z,e,j=p
        for t in(e,j):
            if '#' in t and not re.search(r'#\d',t) and t.count('#')!=z.count('#') and t.count('#')>z.count('#'): print('數字太多',f,n,l);bad+=1
        # 標點由前台補，這裡的句尾標點拿掉，才不會變兩個
        if z[-1] not in '。！？.!?…': e=re.sub(r'(?<!\.)[.?!]$','',e);j=re.sub(r'[。！？]$','',j)
        E.setdefault(z,e);J.setdefault(z,j)
for k,d in(('en',E),('ja',J)): json.dump(d,open(os.path.join(R,'i18n',k+'.json'),'w',encoding='utf8'),ensure_ascii=False,separators=(',',':'))
print(len(E),'句',bad,'個問題')
