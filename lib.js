// طبقة البيانات: Supabase لو متظبط، وإلا وضع تجريبي بـ localStorage
var C=window.CAFE,LIVE=!!(C.SUPABASE_URL&&C.SUPABASE_KEY),TOKEN=null;
function H(extra){var h={apikey:C.SUPABASE_KEY,Authorization:"Bearer "+(TOKEN||C.SUPABASE_KEY),"Content-Type":"application/json"};for(var k in extra||{})h[k]=extra[k];return h}
function api(p,o){o=o||{};o.headers=H(o.headers);return fetch(C.SUPABASE_URL+"/rest/v1/"+p,o).then(function(r){if(!r.ok)throw new Error("خطأ "+r.status);return r.status==204?null:r.text().then(function(t){return t?JSON.parse(t):null})})}
var DB={
 list:function(){if(LIVE){var t=new Promise(function(_,no){setTimeout(function(){no(new Error("timeout"))},7000)});return Promise.race([api("menu_items?select=*&order=sort.asc"),t]).then(function(a){try{localStorage.setItem("dm_cache",JSON.stringify(a))}catch(e){}return a}).catch(function(e){if(window.IS_ADMIN)throw e;var c=localStorage.getItem("dm_cache");return c?JSON.parse(c):window.DEFAULT_ITEMS})}var s=localStorage.getItem("dm_items");return Promise.resolve(s?JSON.parse(s):window.DEFAULT_ITEMS)},
 save:function(it){if(LIVE){return it.id?api("menu_items?id=eq."+it.id,{method:"PATCH",body:JSON.stringify((function(o){var c={};for(var k in o)if(k!=="id")c[k]=o[k];return c})(it))}):api("menu_items",{method:"POST",body:JSON.stringify(it),headers:{Prefer:"return=minimal"}})}
  return DB.list().then(function(a){if(it.id){a=a.map(function(x){return x.id==it.id?Object.assign({},x,it):x})}else{it.id=Date.now();it.sort=it.id;a.push(it)}localStorage.setItem("dm_items",JSON.stringify(a))})},
 del:function(id){if(LIVE)return api("menu_items?id=eq."+id,{method:"DELETE"});return DB.list().then(function(a){localStorage.setItem("dm_items",JSON.stringify(a.filter(function(x){return x.id!=id})))})},
 upload:function(blob,id){if(LIVE){var p=id+'-'+Date.now()+'.webp';return fetch(C.SUPABASE_URL+'/storage/v1/object/menu/'+p,{method:'POST',headers:{apikey:C.SUPABASE_KEY,Authorization:'Bearer '+TOKEN,'Content-Type':'image/webp','x-upsert':'true'},body:blob}).then(function(r){if(!r.ok)throw new Error('فشل رفع الصورة');return C.SUPABASE_URL+'/storage/v1/object/public/menu/'+p})}
  return new Promise(function(ok){var f=new FileReader();f.onload=function(){ok(f.result)};f.readAsDataURL(blob)})},
 login:function(e,p){if(!LIVE)return Promise.resolve(p==="demo");return fetch(C.SUPABASE_URL+"/auth/v1/token?grant_type=password",{method:"POST",headers:{apikey:C.SUPABASE_KEY,"Content-Type":"application/json"},body:JSON.stringify({email:e,password:p})}).then(function(r){return r.json()}).then(function(j){if(!j.access_token)throw new Error("الإيميل أو الباسورد غلط");TOKEN=j.access_token;return true})}
};
function esc(s){return String(s==null?"":s).replace(/[&<>"]/g,function(c){return{"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;"}[c]})}

// ضغط الصورة في المتصفح قبل الرفع: أقصى 900px، WebP، حوالي 50-90KB
function shrink(file,max){max=max||900;return new Promise(function(ok,no){var im=new Image(),u=URL.createObjectURL(file);im.onload=function(){var r=Math.min(1,max/Math.max(im.width,im.height)),c=document.createElement("canvas");c.width=Math.round(im.width*r);c.height=Math.round(im.height*r);c.getContext("2d").drawImage(im,0,0,c.width,c.height);URL.revokeObjectURL(u);c.toBlob(function(b){b?ok(b):no(new Error("الصورة مش مدعومة"))},"image/webp",0.78)};im.onerror=function(){no(new Error("الصورة مش مدعومة"))};im.src=u})}
