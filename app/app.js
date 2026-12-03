const input=document.querySelector('#fileInput'),button=document.querySelector('#inspect'),zone=document.querySelector('#dropZone');
let current=[];
const size=n=>n<1024?n+' B':n<1048576?(n/1024).toFixed(1)+' KB':(n/1048576).toFixed(2)+' MB';
input.addEventListener('change',()=>{button.disabled=!input.files.length;document.querySelector('#progress').textContent=input.files[0]?.name||''});
['dragenter','dragover'].forEach(x=>zone.addEventListener(x,e=>{e.preventDefault();zone.classList.add('drag')}));
['dragleave','drop'].forEach(x=>zone.addEventListener(x,e=>{e.preventDefault();zone.classList.remove('drag')}));
zone.addEventListener('drop',e=>{if(e.dataTransfer.files.length){input.files=e.dataTransfer.files;button.disabled=false;document.querySelector('#progress').textContent=input.files[0].name}});
button.addEventListener('click',async()=>{
 const file=input.files[0];if(!file)return;
 if(file.size>100*1024*1024){alert('File melebihi batas demo 100 MB.');return}
 button.disabled=true;document.querySelector('#progress').textContent='Mengunggah dan membaca objek...';
 const form=new FormData();form.append('file',file);
 try{
  const r=await fetch('/api/inspect',{method:'POST',body:form});
  const data=await r.json();if(!r.ok)throw new Error(data.detail||'Pemeriksaan gagal');
  current=data.objects||[];
  document.querySelector('#fileName').textContent=file.name;
  document.querySelector('#fileSize').textContent=size(file.size);
  document.querySelector('#unityVersion').textContent=data.unity_version||'Tidak diketahui';
  document.querySelector('#serializedCount').textContent=data.serialized_file_count??'-';
  document.querySelector('#objectCount').textContent=data.total_objects??current.length;
  document.querySelector('#typeCount').textContent=Object.keys(data.type_counts||{}).length;
  document.querySelector('#resultStatus').textContent=data.status||'Selesai';
  document.querySelector('#details').textContent=JSON.stringify({header:data.header,files:data.files,warnings:data.warnings,errors:data.errors},null,2);
  const sel=document.querySelector('#typeFilter');sel.innerHTML='<option value="">Semua tipe</option>';
  Object.keys(data.type_counts||{}).sort().forEach(t=>{const o=document.createElement('option');o.value=t;o.textContent=t+' ('+data.type_counts[t]+')';sel.append(o)});
  render();document.querySelector('#report').classList.remove('hidden');document.querySelector('#report').scrollIntoView({behavior:'smooth'});
  document.querySelector('#progress').textContent='Selesai membaca. File sementara akan dibersihkan oleh server.';
 }catch(e){document.querySelector('#progress').textContent='Gagal: '+e.message;alert('Tidak dapat membaca file: '+e.message)}
 finally{button.disabled=false}
});
function render(){
 const q=document.querySelector('#search').value.toLowerCase(),t=document.querySelector('#typeFilter').value;
 const rows=current.filter(o=>(!t||o.type===t)&&(!q||[o.name,o.path_id,o.type,o.container].join(' ').toLowerCase().includes(q))).slice(0,1000);
 const body=document.querySelector('#objects');body.replaceChildren();
 rows.forEach(o=>{const tr=document.createElement('tr');const a=document.createElement('td'),b=document.createElement('td'),c=document.createElement('td');a.textContent=o.name||'(tanpa nama)';const sub=document.createElement('span');sub.textContent='Path ID: '+o.path_id;a.append(sub);b.textContent=o.type;c.textContent=o.container||'-';tr.append(a,b,c);body.append(tr)});
 document.querySelector('#shownCount').textContent=rows.length+' ditampilkan';
 document.querySelector('#truncation').textContent=current.length>1000?'Tampilan dibatasi 1.000 baris agar browser Android tetap ringan. Total objek tetap tercantum pada ringkasan.':'';
}
document.querySelector('#search').addEventListener('input',render);document.querySelector('#typeFilter').addEventListener('change',render);
if('serviceWorker'in navigator)window.addEventListener('load',()=>navigator.serviceWorker.register('/sw.js').catch(()=>{}));