import {chromium} from 'playwright';
import {preview} from 'vite';
import {writeFile} from 'node:fs/promises';
import os from 'node:os';
const server = await preview({preview:{host:'127.0.0.1',port:4173,strictPort:true}});
const browser = await chromium.launch();
const frameworks = ['React','Angular','Vue','Svelte'], raw = [];
const median = values => [...values].sort((a,b)=>a-b)[Math.floor(values.length/2)];
try {
  for (let round = -1; round < 7; round++) {
    for (let n=0; n<4; n++) {
      const framework = frameworks[(n+round+5)%4];
      const page = await browser.newPage({viewport:{width:1200,height:800}});
      page.on('pageerror', e => console.error(framework,e.message));
      await page.goto('http://127.0.0.1:4173/?app='+framework);
      await page.waitForFunction(()=>Boolean(window.taskBench));
      // Exercise the manual CRUD entry points before the timed work.
      await page.locator('#name').fill('Practice');
      await page.getByRole('button',{name:'Save task'}).click();
      await page.getByRole('button',{name:'Edit',exact:true}).click();
      await page.locator('#name').fill('Reviewed'); await page.locator('#priority').selectOption('High');
      await page.getByRole('button',{name:'Save task'}).click();
      await page.locator('li').filter({hasText:'ReviewedHigh'}).waitFor();
      await page.getByRole('button',{name:'Delete'}).click();
      await page.locator('li').waitFor({state:'detached'});
      const cdp = await page.context().newCDPSession(page);
      const heap = async () => {await cdp.send('HeapProfiler.collectGarbage'); return (await cdp.send('Runtime.getHeapUsage')).usedSize;};
      const emptyHeap = await heap();
      for (const size of [100,500,1000]) {
        const sample = await page.evaluate(async size => {
          const root = document.querySelector('#mount');
          async function time(action, verify) {
            const finished = new Promise((resolve,reject)=>{
              const timer = setTimeout(()=>{observer.disconnect();reject(new Error('DOM update timed out'));},5000);
              const observer = new MutationObserver(()=>{
                if (!verify()) return;
                void root.offsetHeight; observer.disconnect();clearTimeout(timer);resolve(performance.now());
              });
              observer.observe(root,{subtree:true,childList:true,attributes:true,characterData:true});
            });
            const start = performance.now(); action(); return (await finished)-start;
          }
          const rows=()=>root.querySelectorAll('li');
          if (rows().length) await time(()=>taskBench.seed(0),()=>!rows().length);
          const render=await time(()=>taskBench.seed(size),()=>rows().length===size);
          const update=await time(()=>taskBench.update(),()=>rows()[49]?.querySelector('span').textContent==='Edited 50' && rows()[49].querySelector('small').textContent==='High');
          const remove=await time(()=>taskBench.remove(),()=>rows().length===size-50 && rows()[0]?.dataset.id==='51');
          return {render,update,remove};
        },size);
        if (round>=0) raw.push({round,framework,size,...sample});
      }
      await page.evaluate(()=>taskBench.seed(1000));
      await page.waitForFunction(()=>document.querySelectorAll('li').length===1000);
      const delta=(await heap()-emptyHeap)/1048576;
      if(round>=0) raw.at(-1).heapMiB=delta;
      await page.close();
    }
  }
  const lines=['# DOM performance results','',new Date().toISOString()+' · Chromium '+browser.version()+' · '+os.platform()+' '+os.arch()+' · '+os.cpus()[0].model,'','Median of seven measured trials after one warm-up. Times in milliseconds. Heap delta in MiB is measured after forced garbage collection, for 1,000 rows.','','| Framework | Rows | Render | Update 50 | Delete 50 | Heap delta |','|---|---:|---:|---:|---:|---:|'];
  const summaries=[];
  for (const size of [100,500,1000]) for (const framework of frameworks) {
    const rows=raw.filter(r=>r.framework===framework && r.size===size);
    const values=['render','update','remove'].map(k=>median(rows.map(r=>r[k])));
    summaries.push({size,framework,values});
    lines.push('| '+[framework,size,...values.map(v=>v.toFixed(2)),size===1000?median(rows.map(r=>r.heapMiB)).toFixed(2):'—'].join(' | ')+' |');
  }
  lines.push('','## Reflection','');
  const results=['rendering','updating','deleting'].map((op,i)=>{
    const best=summaries.filter(r=>r.size===1000).sort((a,b)=>a.values[i]-b.values[i])[0];
    return best.framework+' had the lowest median for '+op+' at 1,000 rows ('+best.values[i].toFixed(2)+' ms).';
  }).join(' ');
  lines.push(results+' The advantage applies to this browser, machine and workload. Small differences can change order on another run, especially when most of the cost is layout shared by every implementation.','',
    'A fair comparison required the four lists to produce the same row shape and keep stable identities. Without stable keys an implementation could remove a task by relabelling an existing row, which changes the work being measured. The timer begins at the state change and stops after observing the expected DOM and forcing layout. That includes data allocation and reconciliation. It leaves out network transfer, startup compilation and the next physical display refresh.','',
    'React reconciles component output, Vue tracks a reactive collection, Svelte compiles a keyed list update, and Angular checks its tracked rows during a change-detection pass. Those mechanisms suggest possible explanations for differences, but these end-to-end timings cannot isolate the time spent inside each mechanism. Creating many elements also exercises browser layout, while changing fifty labels leaves most nodes intact.','',
    'The memory column measures a change in retained JavaScript heap after garbage collection. It excludes native browser and graphics allocations, and a small change may be dominated by garbage-collection timing. A production decision would also require startup measurements, accessibility checks and repeated trials on the phones or laptops students actually use.');
  await writeFile('RESULTS.md',lines.join('\n')+'\n');
  await writeFile('samples.json',JSON.stringify(raw,null,2)+'\n');
} finally {await browser.close();await new Promise(r=>server.httpServer.close(r));}
