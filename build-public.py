#!/usr/bin/env python3
"""Build the public GitHub Pages artifact. No private content is an input."""
import argparse
from datetime import date, datetime, timedelta
from pathlib import Path
import re
import shutil
from urllib.parse import urlsplit
from zoneinfo import ZoneInfo
from bs4 import BeautifulSoup

parser=argparse.ArgumentParser()
parser.add_argument('--source', type=Path, default=Path('.'))
parser.add_argument('--out', type=Path, default=Path('_site'))
parser.add_argument('--date', type=date.fromisoformat)
args=parser.parse_args()
src=args.source.resolve(); out=args.out.resolve()
if out==src or out.exists():parser.error('Use a new build directory, outside the source root or in a new child directory.')
today=args.date or datetime.now(ZoneInfo('America/Sao_Paulo')).date()
recent={(today-timedelta(days=i)).isoformat() for i in range(5)}
worker=(src/'sw.js').read_text()
old=re.search(r'(?s)const publicFiles = new Set\(\[(.*?)\]\.map\(path',worker)
assert old
files=set(re.findall(r"'\./([^']+)'",old[1]))
assert all(re.fullmatch(r'[a-z0-9._-]+',n) and not n.startswith('.') for n in files)
assert {'index.html','radar.html','relogios.html','edicoes.js'}<=files
html={}; removed_pages=set(); expired_media=set(); kept_media=set()

def image_names(root):
 return {urlsplit(x['src']).path.removeprefix('./') for x in root.select('img[src]') if x['src'].startswith('./')}

def page_status(node):
 raw=node.get('data-published')
 if not raw or not re.fullmatch(r'\d{4}-\d{2}-\d{2}',raw):raise ValueError('missing or invalid publication date')
 date.fromisoformat(raw)
 return raw in recent

for n in sorted(files):
 f=src/n
 if not f.is_file() or f.is_symlink():raise ValueError(f'Unverified public asset: {n}')
 if not n.endswith('.html'):continue
 text=f.read_text(); parsed=BeautifulSoup(text,'html.parser'); m=parsed.select_one('main[data-editions]')
 if not m:
  html[n]=text;kept_media.update(image_names(parsed));continue
 for node in m.select('.watch-item,.story,.edition-showcase'):
  if not page_status(node):expired_media.update(image_names(node));node.decompose()
 if m['data-editions']=='detail' and not m.select_one('.story'):
  removed_pages.add(n);continue
 kept_media.update(image_names(parsed)); html[n]=str(parsed)

assets=files-removed_pages-(expired_media-kept_media)
assert 'index.html' in html and 'radar.html' in html and 'relogios.html' in html
out.mkdir(parents=True); (out/'.nojekyll').touch()
for n in sorted(assets):
 if n in html:(out/n).write_text(html[n])
 else:shutil.copyfile(src/n,out/n)
# Publish only the public authentication shell; keep its route and assets out of the service worker.
auth_shell_files=('index.html','base.css','area.css','sessao.js','estrutura.js','painel.js')
auth_shell=src/'privado'
if auth_shell.is_symlink():raise ValueError('Unverified public auth shell directory')
(out/'privado').mkdir()
for name in auth_shell_files:
 file=auth_shell/name
 if not file.is_file() or file.is_symlink():raise ValueError(f'Unverified public auth shell file: {name}')
 shutil.copyfile(file,out/'privado'/name)
# Temporary same-origin QA shell; auth and real data are still served only by Cognito and AppSync.
qa_shell=src/'colecao-qa'
if qa_shell.exists():
 if not qa_shell.is_dir() or qa_shell.is_symlink():raise ValueError('Unverified QA shell directory')
 if {f.name for f in qa_shell.iterdir()}!=set(auth_shell_files):raise ValueError('Unexpected QA shell file set')
 (out/'colecao-qa').mkdir()
 for name in auth_shell_files:
  file=qa_shell/name
  if not file.is_file() or file.is_symlink():raise ValueError(f'Unverified QA shell file: {name}')
  shutil.copyfile(file,out/'colecao-qa'/name)
# Temporary isolated preview; keep it outside both current collection shells and the service worker.
fluxo_archive=src/'colecao-fluxo-qa.zip'
if fluxo_archive.exists():
 from zipfile import ZipFile
 from stat import S_ISREG
 fluxo_files=set(auth_shell_files)|{'cadastro.js'}
 if not fluxo_archive.is_file() or fluxo_archive.is_symlink() or fluxo_archive.stat().st_size>250000:
  raise ValueError('Unverified isolated preview archive')
 with ZipFile(fluxo_archive) as archive:
  entries=archive.infolist()
  if len(entries)!=len(fluxo_files) or {e.filename for e in entries}!=fluxo_files or any(e.file_size>200000 or not S_ISREG(e.external_attr>>16) for e in entries):
   raise ValueError('Unexpected isolated preview archive contents')
  (out/'colecao-fluxo-qa').mkdir()
  for name in sorted(fluxo_files):
   (out/'colecao-fluxo-qa'/name).write_bytes(archive.read(name))
head=worker[:old.start(1)]; tail=worker[old.end(1):]
worker=head+'\n  '+',\n  '.join(repr('./'+n) for n in ['./']+sorted(assets) if n!='./') + ',\n  \'./\',\n'+tail
worker, count = re.subn(r'(const cacheName = `\$\{prefix\}[^`]+)(`;)', lambda m: m[1]+'-'+today.isoformat()+m[2], worker, count=1)
assert count==1, 'Missing versioned service-worker cache'
(out/'sw.js').write_text(worker)
print(f'{today.isoformat()}: {len(assets)+1} public files; {len(removed_pages)} individual expired or future pages removed.')

