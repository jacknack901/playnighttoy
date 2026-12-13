from pathlib import Path
import re

root=Path("/tmp/src/PlayNight_Raster_Printer_v1.5.5")
pkg=root/"app/src/main/java/tw/playnight/rasterprinter"

legacy=r'''package tw.playnight.rasterprinter;

import android.graphics.*;
import android.util.Base64;
import com.google.zxing.*;
import com.google.zxing.common.HybridBinarizer;
import java.util.*;
import org.json.*;

public final class LegacyInvoiceRenderer {
    static final class Parsed {
        final ArrayList<String> qrTexts=new ArrayList<>();
        final ArrayList<Bitmap> graphics=new ArrayList<>();
    }

    public static byte[] fromAmego(JSONObject invoice,String base64) throws Exception {
        byte[] esc=Base64.decode(base64,Base64.DEFAULT);
        Parsed parsed=parse(esc);
        Bitmap bm=render(invoice,parsed);
        return InvoiceRenderer.toEscPos(bm);
    }

    static Parsed parse(byte[] b){
        Parsed out=new Parsed();
        ArrayList<Bitmap> starRun=new ArrayList<>();
        int starWidth=-1;
        int i=0;
        while(i<b.length){
            int c=u(b[i]);

            if(i+7<b.length && c==0x1d && u(b[i+1])==0x76 && u(b[i+2])==0x30){
                flushRun(out,starRun);starWidth=-1;
                int wb=u(b[i+4])+(u(b[i+5])<<8);
                int h=u(b[i+6])+(u(b[i+7])<<8);
                int len=wb*h,start=i+8;
                if(wb>0&&h>0&&start+len<=b.length){
                    Bitmap bm=bitsToBitmap(b,start,wb,h);
                    if(bm!=null)out.graphics.add(bm);
                    i=start+len;continue;
                }
            }

            if(i+4<b.length && c==0x1b && u(b[i+1])==0x2a){
                int m=u(b[i+2]),n=u(b[i+3])+(u(b[i+4])<<8);
                int bytesPerCol=(m==32||m==33)?3:1;
                int len=n*bytesPerCol,start=i+5;
                if(n>0&&start+len<=b.length){
                    Bitmap strip=escStarBitmap(b,start,n,bytesPerCol);
                    if(starWidth!=-1&&starWidth!=n)flushRun(out,starRun);
                    starWidth=n;starRun.add(strip);
                    i=start+len;continue;
                }
            }

            if(i+7<b.length && c==0x1d && u(b[i+1])==0x28 && u(b[i+2])==0x6b){
                int p=u(b[i+3])+(u(b[i+4])<<8);
                if(p>=3 && i+5+p<=b.length && u(b[i+5])==0x31 && u(b[i+6])==0x50 && u(b[i+7])==0x30){
                    flushRun(out,starRun);starWidth=-1;
                    int len=p-3,start=i+8;
                    String s=new String(b,start,len,java.nio.charset.StandardCharsets.UTF_8).replace("\u0000","").trim();
                    if(!s.isEmpty()&&!out.qrTexts.contains(s))out.qrTexts.add(s);
                    i=start+len;continue;
                }
            }

            if(c==0x0a||c==0x0d){i++;continue;}
            if(c==0x1b && i+1<b.length){
                int c2=u(b[i+1]);
                if(c2==0x33||c2==0x32||c2==0x4a||c2==0x64||c2==0x61||c2==0x45||c2==0x21){
                    int skip=(c2==0x32)?2:Math.min(3,b.length-i);
                    i+=skip;continue;
                }
            }
            if(c>=0x20 || c==0x1d){flushRun(out,starRun);starWidth=-1;}
            i++;
        }
        flushRun(out,starRun);
        recoverQrFromGraphics(out);
        return out;
    }

    static int u(byte b){return b&0xff;}

    static Bitmap bitsToBitmap(byte[] b,int off,int wb,int h){
        int w=wb*8;
        if(w<=0||h<=0||w>1024||h>3000)return null;
        Bitmap bm=Bitmap.createBitmap(w,h,Bitmap.Config.ARGB_8888);bm.eraseColor(Color.WHITE);
        for(int y=0;y<h;y++)for(int xb=0;xb<wb;xb++){
            int v=u(b[off+y*wb+xb]);
            for(int bit=0;bit<8;bit++)if((v&(0x80>>bit))!=0)bm.setPixel(xb*8+bit,y,Color.BLACK);
        }
        return bm;
    }

    static Bitmap escStarBitmap(byte[] b,int off,int n,int bytesPerCol){
        int h=bytesPerCol*8;
        Bitmap bm=Bitmap.createBitmap(n,h,Bitmap.Config.ARGB_8888);bm.eraseColor(Color.WHITE);
        for(int x=0;x<n;x++)for(int k=0;k<bytesPerCol;k++){
            int v=u(b[off+x*bytesPerCol+k]);
            for(int bit=0;bit<8;bit++)if((v&(0x80>>bit))!=0)bm.setPixel(x,k*8+bit,Color.BLACK);
        }
        return bm;
    }

    static void flushRun(Parsed out,ArrayList<Bitmap> run){
        if(run.isEmpty())return;
        if(run.size()==1){
            Bitmap b=run.get(0);if(b.getWidth()>=80&&b.getHeight()>=16)out.graphics.add(b);
        }else{
            int w=0,h=0;for(Bitmap b:run){w=Math.max(w,b.getWidth());h+=b.getHeight();}
            if(w>0&&h>0&&w<=1024&&h<=3000){
                Bitmap all=Bitmap.createBitmap(w,h,Bitmap.Config.ARGB_8888);all.eraseColor(Color.WHITE);Canvas c=new Canvas(all);
                int y=0;for(Bitmap b:run){c.drawBitmap(b,(w-b.getWidth())/2f,y,null);y+=b.getHeight();}
                out.graphics.add(all);
            }
        }
        run.clear();
    }

    static void recoverQrFromGraphics(Parsed p){
        if(p.qrTexts.size()>=2)return;
        for(Bitmap g:p.graphics){
            for(Bitmap c:crops(g)){
                String s=decodeQr(c);
                if(s!=null&&!s.isEmpty()&&!p.qrTexts.contains(s))p.qrTexts.add(s);
                if(p.qrTexts.size()>=2)return;
            }
        }
    }

    static List<Bitmap> crops(Bitmap b){
        ArrayList<Bitmap> out=new ArrayList<>();out.add(b);
        int w=b.getWidth(),h=b.getHeight();
        if(w>=280&&h>=100){
            int half=w/2;
            out.add(Bitmap.createBitmap(b,0,0,half,h));
            out.add(Bitmap.createBitmap(b,half,0,w-half,h));
            int sq=Math.min(half,h);
            out.add(Bitmap.createBitmap(b,Math.max(0,(half-sq)/2),Math.max(0,h-sq),sq,sq));
            int rw=w-half,rsq=Math.min(rw,h);
            out.add(Bitmap.createBitmap(b,half+Math.max(0,(rw-rsq)/2),Math.max(0,h-rsq),rsq,rsq));
        }
        return out;
    }

    static String decodeQr(Bitmap b){
        try{
            int w=b.getWidth(),h=b.getHeight();if(w<60||h<60)return null;
            int[] px=new int[w*h];b.getPixels(px,0,w,0,0,w,h);
            RGBLuminanceSource src=new RGBLuminanceSource(w,h,px);
            BinaryBitmap bb=new BinaryBitmap(new HybridBinarizer(src));
            Map<DecodeHintType,Object> hints=new EnumMap<>(DecodeHintType.class);
            hints.put(DecodeHintType.TRY_HARDER,Boolean.TRUE);
            hints.put(DecodeHintType.POSSIBLE_FORMATS,Collections.singletonList(BarcodeFormat.QR_CODE));
            com.google.zxing.Result r=new MultiFormatReader().decode(bb,hints);
            return r==null?null:r.getText();
        }catch(Exception e){return null;}
    }

    static Bitmap bestQrImage(Parsed p,int which){
        ArrayList<Bitmap> candidates=new ArrayList<>();
        for(Bitmap g:p.graphics){
            int w=g.getWidth(),h=g.getHeight();
            if(h>=90&&w>=90&&w<=h*14/10&&h<=w*14/10)candidates.add(g);
            else if(w>=280&&h>=120){
                int half=w/2,sq=Math.min(half,h);
                candidates.add(Bitmap.createBitmap(g,Math.max(0,(half-sq)/2),Math.max(0,h-sq),sq,sq));
                int rw=w-half,rsq=Math.min(rw,h);
                candidates.add(Bitmap.createBitmap(g,half+Math.max(0,(rw-rsq)/2),Math.max(0,h-rsq),rsq,rsq));
            }
        }
        candidates.sort((a,b)->Integer.compare(b.getWidth()*b.getHeight(),a.getWidth()*a.getHeight()));
        return which<candidates.size()?candidates.get(which):null;
    }

    static Bitmap scaleMono(Bitmap src,int w,int h){
        Bitmap out=Bitmap.createBitmap(w,h,Bitmap.Config.ARGB_8888);out.eraseColor(Color.WHITE);Canvas c=new Canvas(out);
        Paint p=new Paint();p.setFilterBitmap(false);p.setDither(false);c.drawBitmap(src,null,new Rect(0,0,w,h),p);return out;
    }

    static Bitmap render(JSONObject p,Parsed parsed) throws Exception {
        String seller=p.optString("sn","頑夜 TOY"),title=p.optString("ti","電子發票證明聯補印");
        String period=p.optString("pe",""),num=p.optString("n",""),numD=p.optString("nd",num);
        String date=p.optString("d",""),time=p.optString("t",""),random=p.optString("r","");
        String sellerId=p.optString("si",""),buyerId=p.optString("bi",""),barcode=p.optString("b","");
        int amount=(int)Math.round(p.optDouble("a",0));

        Bitmap bm=Bitmap.createBitmap(384,620,Bitmap.Config.ARGB_8888);Canvas c=new Canvas(bm);c.drawColor(Color.WHITE);
        InvoiceRenderer.center(c,seller,28,20,true);
        InvoiceRenderer.center(c,title,58,22,true);
        InvoiceRenderer.center(c,period,92,22,true);
        InvoiceRenderer.fitCenter(c,numD,135,350,36,true);
        InvoiceRenderer.left(c,date,18,171,18,false);InvoiceRenderer.left(c,time,226,171,18,false);
        InvoiceRenderer.left(c,"隨機碼 "+random,18,201,17,false);InvoiceRenderer.left(c,"總計 "+amount,220,201,17,true);
        InvoiceRenderer.left(c,"賣方 "+sellerId,18,231,17,false);
        if(!buyerId.isEmpty())InvoiceRenderer.left(c,"買方 "+buyerId,215,231,17,false);

        if(!barcode.isEmpty()){Bitmap bc=InvoiceRenderer.code(barcode,BarcodeFormat.CODE_39,336,54);c.drawBitmap(bc,24,255,null);}

        Bitmap q1=null,q2=null;
        if(parsed.qrTexts.size()>=2){
            q1=InvoiceRenderer.code(parsed.qrTexts.get(0),BarcodeFormat.QR_CODE,150,150);
            q2=InvoiceRenderer.code(parsed.qrTexts.get(1),BarcodeFormat.QR_CODE,150,150);
        }else{
            q1=bestQrImage(parsed,0);q2=bestQrImage(parsed,1);
            if(q1!=null)q1=scaleMono(q1,150,150);
            if(q2!=null)q2=scaleMono(q2,150,150);
        }
        if(q1==null||q2==null)throw new Exception("Amego 官方補印資料中無法取得兩個 QR 圖形");
        c.drawBitmap(q1,27,335,null);c.drawBitmap(q2,207,335,null);
        InvoiceRenderer.center(c,"※ 補印 ※",525,18,true);
        InvoiceRenderer.center(c,"頑夜 TOY",558,14,false);
        return bm;
    }
}
'''
(pkg/"LegacyInvoiceRenderer.java").write_text(legacy)

p=pkg/"PrinterService.java"
s=p.read_text()
s=s.replace("1.5.5-raster-agent","1.5.6-fast-raster")
old='''            if("INVOICE_RASTER".equals(type)){
                JSONObject payload=cmd.optJSONObject("payload");
                JSONObject ras=payload==null?null:payload.optJSONObject("raster");
                if(ras==null)throw new Exception("工作缺少 raster payload");
                byte[] bytes=InvoiceRenderer.fromPayload(ras);
                UsbPrinter.Result pr=UsbPrinter.print(this,bytes);
                if(!pr.ok)throw new Exception(pr.message);
                ok=true;result=pr.message;
            }else if("TEST_PRINT".equals(type)){'''
new='''            if("INVOICE_RASTER".equals(type)){
                JSONObject payload=cmd.optJSONObject("payload");
                JSONObject ras=payload==null?null:payload.optJSONObject("raster");
                if(ras==null)throw new Exception("工作缺少 raster payload");
                byte[] bytes=InvoiceRenderer.fromPayload(ras);
                UsbPrinter.Result pr=UsbPrinter.print(this,bytes);
                if(!pr.ok)throw new Exception(pr.message);
                ok=true;result="FAST RASTER｜"+pr.message;
            }else if("INVOICE_LEGACY_RASTER".equals(type)){
                JSONObject payload=cmd.optJSONObject("payload");
                String cacheKey=payload==null?"":payload.optString("cacheKey","");
                if(cacheKey.isEmpty())throw new Exception("舊發票工作缺少 cacheKey");
                JSONObject req=new JSONObject();req.put("cacheKey",cacheKey);
                JSONObject data=call(cfg,"legacyRasterData",req);
                if(!data.optBoolean("ok"))throw new Exception(data.optString("message","讀取舊發票補印資料失敗"));
                JSONObject info=data.optJSONObject("invoice");
                String b64=data.optString("base64Data","");
                if(info==null||b64.isEmpty())throw new Exception("舊發票補印資料不完整");
                byte[] bytes=LegacyInvoiceRenderer.fromAmego(info,b64);
                UsbPrinter.Result pr=UsbPrinter.print(this,bytes);
                if(!pr.ok)throw new Exception(pr.message);
                ok=true;result="LEGACY→FAST RASTER｜"+pr.message;
            }else if("TEST_PRINT".equals(type)){'''
if old not in s: raise SystemExit("service block not found")
p.write_text(s.replace(old,new))

p=pkg/"UsbPrinter.java"
s=p.read_text()
old='''            int off=0;
            final int CHUNK=4096;
            while(off<data.length){
                int n=Math.min(CHUNK,data.length-off);
                byte[] part=Arrays.copyOfRange(data,off,off+n);
                int sent=cn.bulkTransfer(out,part,part.length,5000);
                if(sent<=0)return new Result(false,"USB bulkTransfer 失敗 @"+off);
                off+=sent;
            }'''
new='''            int off=0;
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
            }'''
if old not in s: raise SystemExit("usb block not found")
p.write_text(s.replace(old,new))

p=pkg/"MainActivity.java"
p.write_text(p.read_text().replace("v1.5.5｜COUNTER-RASTER","v1.5.6 Fast Raster｜COUNTER-RASTER"))

p=root/"app/build.gradle"
s=p.read_text().replace("versionCode 155","versionCode 156")
s=re.sub(r"versionName ['\"][^'\"]+['\"]","versionName '1.5.6-fast-raster'",s)
p.write_text(s)
