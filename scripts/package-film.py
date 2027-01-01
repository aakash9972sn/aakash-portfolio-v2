from PIL import Image, ImageFilter
from pathlib import Path
import json, subprocess, tempfile
src=Path('art/film')
# Interpolate the original rendered camera frames using motion estimation.
# This is own-generated silent footage, not the reference's footage.
with tempfile.TemporaryDirectory(prefix='kinetic-film-') as tmp:
 dst=Path(tmp);ff=['ffmpeg','-y','-hide_banner','-loglevel','error','-framerate','8','-i',str(src/'%03d.png'),'-vf','scale=768:432:flags=lanczos,minterpolate=fps=24:mi_mode=mci:mc_mode=aobmc:me_mode=bidir:vsbmc=1','-threads','4',str(dst/'%04d.png')]
 subprocess.run(ff,check=True,timeout=180)
 paths=sorted(dst.glob('*.png'))
 # minterpolate omits some final frames without future motion estimates. Preserve endpoint.
 widths,heights=768,432;last=dst/'end.png';Image.open(src/'032.png').resize((widths,heights),Image.Resampling.LANCZOS).save(last)
 paths.append(last)
 per=12;cols=4;rows=3;names=[]
 for start in range(0,len(paths),per):
  sheet=Image.new('RGB',(widths*cols,heights*rows),'#07111d')
  for j,p in enumerate(paths[start:start+per]):
   im=Image.open(p).convert('RGB');sheet.paste(im,((j%cols)*widths,(j//cols)*heights))
  name=f'camera-{start//per:02d}.webp';sheet.save(src/name,quality=82,method=4);names.append('art/film/'+name)
 manifest={'frames':len(paths),'width':widths,'height':heights,'perSheet':per,'columns':cols,'sheets':names}
 (src/'manifest.json').write_text(json.dumps(manifest))
 print(json.dumps(manifest))
