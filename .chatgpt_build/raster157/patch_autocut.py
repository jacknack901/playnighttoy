from pathlib import Path
import re
root=Path("/tmp/src/PlayNight_Raster_Printer_v1.5.5")
pkg=root/"app/src/main/java/tw/playnight/rasterprinter"

# UsbPrinter.java
p=pkg/"UsbPrinter.java"
s=p.read_text()
needle="    public static Result print(Context c, byte[] data){"
helper=r'''    private static int send(UsbDeviceConnection cn, UsbEndpoint out, byte[] data, int off, int len){
        if(Build.VERSION.SDK_INT>=18)return cn.bulkTransfer(out,data,off,len,3000);
        byte[] part=Arrays.copyOfRange(data,off,off+len);
        return cn.bulkTransfer(out,part,part.length,3000);
    }

    private static Result sendAll(UsbDeviceConnection cn, UsbEndpoint out, byte[] data){
        int off=0;
        final int CHUNK=16384;
        while(off<data.length){
            int n=Math.min(CHUNK,data.length-off);
            int sent=send(cn,out,data,off,n);
            if(sent<=0)return new Result(false,"USB bulkTransfer 失敗 @"+off);
            off+=sent;
        }
        return new Result(true,"USB 已送出 "+data.length+" bytes");
    }

    // 先走 4 行，再送 ESC/POS 標準全切：GS V 0
    private static final byte[] FEED_AND_FULL_CUT=new byte[]{0x1B,0x64,0x04,0x1D,0x56,0x00};

'''+needle
if needle not in s: raise SystemExit("print needle missing")
s=s.replace(needle,helper,1)

old=r'''            int off=0;
            final int CHUNK=16384;
            while(off<data.length){
                int n=Math.min(CHUNK,data.length-off);
                int sent;
                if(Build.VERSION.SDK_INT>=18)sent=cn.bulkTransfer(out,data,off,n,3000);
                else{
                    byte[] part=Arrays.copyOfRange(data,off,off+n);
                    sent=cn.bulkTransfer(out,part,part.length,3000);
                }
                if(sent<=0)return new Result(false,"USB bulkTransfer 失敗 @"+off);
                off+=sent;
            }
            return new Result(true,"USB 已送出 "+data.length+" bytes");'''
new=r'''            Result printed=sendAll(cn,out,data);
            if(!printed.ok)return printed;
            Result cut=sendAll(cn,out,FEED_AND_FULL_CUT);
            if(!cut.ok)return new Result(true,"發票已列印；自動切紙指令送出失敗");
            return new Result(true,"USB 已送出 "+data.length+" bytes｜已送自動全切");'''
if old not in s: raise SystemExit("transfer block missing")
s=s.replace(old,new,1)

insert=r'''
    public static Result cutOnly(Context c){
        UsbManager m=(UsbManager)c.getSystemService(Context.USB_SERVICE);
        UsbDevice d=find(c);
        if(d==null)return new Result(false,"找不到 Scangle USB 印表機");
        if(!m.hasPermission(d))return new Result(false,"USB 尚未授權");
        UsbInterface intf=null; UsbEndpoint out=null;
        for(int i=0;i<d.getInterfaceCount() && out==null;i++){
            UsbInterface f=d.getInterface(i);
            for(int j=0;j<f.getEndpointCount();j++){
                UsbEndpoint e=f.getEndpoint(j);
                if(e.getType()==UsbConstants.USB_ENDPOINT_XFER_BULK && e.getDirection()==UsbConstants.USB_DIR_OUT){intf=f;out=e;break;}
            }
        }
        if(intf==null||out==null)return new Result(false,"USB 找不到 Bulk OUT endpoint");
        UsbDeviceConnection cn=m.openDevice(d);
        if(cn==null)return new Result(false,"USB openDevice 失敗");
        try{
            if(!cn.claimInterface(intf,true))return new Result(false,"USB claimInterface 失敗");
            return sendAll(cn,out,FEED_AND_FULL_CUT);
        }finally{
            try{cn.releaseInterface(intf);}catch(Exception ignored){}
            cn.close();
        }
    }
'''
pos=s.rfind("\n}")
s=s[:pos]+insert+s[pos:]
p.write_text(s)

# MainActivity.java
p=pkg/"MainActivity.java"
s=p.read_text()
s=s.replace("v1.5.6 Fast Raster｜COUNTER-RASTER","v1.5.7 Fast Raster + Auto Cut｜COUNTER-RASTER")
old='''        Button start=btn("▶ 開始背景列印"); Button stop=btn("■ 停止服務"); Button test=btn("🧾 Raster 測試列印");
        row2.addView(start,new LinearLayout.LayoutParams(0,-2,1)); row2.addView(stop,new LinearLayout.LayoutParams(0,-2,1)); row2.addView(test,new LinearLayout.LayoutParams(0,-2,1)); root.addView(row2);'''
new='''        Button start=btn("▶ 開始背景列印"); Button stop=btn("■ 停止服務"); Button test=btn("🧾 Raster 測試列印");
        row2.addView(start,new LinearLayout.LayoutParams(0,-2,1)); row2.addView(stop,new LinearLayout.LayoutParams(0,-2,1)); row2.addView(test,new LinearLayout.LayoutParams(0,-2,1)); root.addView(row2);
        Button cutTest=btn("✂ 切紙測試（走紙後全切）"); root.addView(cutTest);'''
if old not in s: raise SystemExit("row2 missing")
s=s.replace(old,new,1)

needle='''        test.setOnClickListener(v->{ save(); new Thread(()->{'''
listener='''        cutTest.setOnClickListener(v->{ save(); new Thread(()->{
            try{
                UsbPrinter.Result r=UsbPrinter.cutOnly(this);
                runOnUiThread(()->toast(r.ok?"已送切紙指令；若硬體有自動切刀應會切開":"切紙測試失敗："+r.message));
            }catch(Exception e){runOnUiThread(()->toast("切紙測試失敗："+e.getMessage()));}
        }).start(); });

'''
if needle not in s: raise SystemExit("test listener missing")
s=s.replace(needle,listener+needle,1)
p.write_text(s)

# service + gradle version
p=pkg/"PrinterService.java"
p.write_text(p.read_text().replace("1.5.6-fast-raster","1.5.7-fast-raster-autocut"))

p=root/"app/build.gradle"
s=p.read_text()
s=s.replace("versionCode 156","versionCode 157")
s=re.sub(r"versionName ['\"][^'\"]+['\"]","versionName '1.5.7-fast-raster-autocut'",s)
p.write_text(s)
