#!/bin/zsh
# sort les temps du film (story.ts) : shorts/euromillions/shots.json (contrôle qualité) et shorts/euromillions/audio/times.json (bande-son)
mkdir -p shorts/euromillions/audio remotion-tmp
npx esbuild src/videos/euromillions/story.ts --bundle --format=cjs --platform=node --loader:.json=json --outfile=remotion-tmp/em_story.cjs --log-level=error
node -e '
const s=require(process.cwd()+"/remotion-tmp/em_story.cjs"),fs=require("fs");
const sh=s.SHOTS.map(x=>({id:x.id,a:x.a,b:x.b}));
fs.writeFileSync("shorts/euromillions/shots.json",JSON.stringify({shots:sh}));
fs.writeFileSync("shorts/euromillions/audio/times.json",JSON.stringify({total:s.TOTAL,W:s.W,T:s.T,FW:s.FW.map(b=>b.t),BIN:s.BIN,shots:sh}));
console.log("total",s.TOTAL,(s.TOTAL/30).toFixed(2)+" s"); console.log(sh.map(x=>x.id+":"+x.a+"-"+x.b).join("  ")); console.log(JSON.stringify(s.T));'
