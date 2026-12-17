const fs=require('fs');
function patch(file){
  let s=fs.readFileSync(file,'utf8');
  // collect floorY per area by simple scan: find each area block's floorY
  // We'll do a line-based pass: track current floorY.
  const lines=s.split(/\r?\n/);
  let floorY=null;
  for(let i=0;i<lines.length;i++){
    const m=lines[i].match(/\bfloorY\s*:\s*(\d+)/);
    if(m) floorY=Number(m[1]);
    if(floorY!=null){
      lines[i]=lines[i].replace(/(defaultSpawn\s*:\s*\{[^}]*?\by\s*:\s*)(\d+)(\s*\})/g,(a,p1,y,p3)=> (Math.abs(Number(y)-(floorY-15))<=2 || Number(y)===floorY-15) ? p1+floorY+p3 : a);
      // targetSpawn/respawn: if they were exactly floorY-15 relative to nearest previous floorY in same file context, adjust
      lines[i]=lines[i].replace(/((?:targetSpawn|respawn)\s*:\s*\{[^}]*?\by\s*:\s*)(\d+)(\s*\})/g,(a,p1,y,p3)=> (Number(y)===floorY-15) ? p1+floorY+p3 : a);
    }
  }
  fs.writeFileSync(file, lines.join('\n'));
  console.log('patched', file);
}
['src/levels/Chapter1Shore.js','src/levels/Chapter2Village.js','src/levels/Chapter3Passage.js','src/levels/Chapter4Beacon.js'].forEach(patch);
