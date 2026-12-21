"""Run after npm run build. Pass the destination directory as the argument."""
import sys
from pathlib import Path
from zipfile import ZipFile,ZIP_DEFLATED
app=Path(__file__).resolve().parents[1]
root=app.parents[1]
out=Path(sys.argv[1]) if len(sys.argv)>1 else root.parent
out.mkdir(exist_ok=True,parents=True)
def add_tree(z,tree,prefix,exclude=()):
    for f in sorted(tree.rglob('*')):
        rel=f.relative_to(tree)
        if not f.is_file() or any(s in exclude for s in rel.parts):continue
        if f.suffix in ('.log','.tsbuildinfo','.pyc','.zip') or f.name.startswith('.env'):continue
        z.write(f,prefix+'/'+rel.as_posix())
assert (app/'dist/index.html').exists()
for name in ['HyperLinux','HyperLinux-Ready']:
    path=out/(name+'.zip')
    with ZipFile(path,'w',compression=ZIP_DEFLATED,compresslevel=4) as z:
        if name=='HyperLinux':
            add_tree(z,root,name,('node_modules','dist','.git','.vercel','__pycache__'))
        else:
            add_tree(z,app/'dist',name+'/site')
            add_tree(z,app/'scripts/ready',name)
            for doc in ('LICENSE','README.md','SECURITY.md'):
                z.write(root/doc,name+'/'+doc)
    with ZipFile(path) as z:
        assert z.testzip() is None
        print(name,len(z.namelist()),path.stat().st_size)
