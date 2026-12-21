"""Optional local ComfyUI API client. Python 3.9+, standard library only."""
import argparse, copy, hashlib, json, re, secrets, sys, time, urllib.parse, urllib.request
from pathlib import Path
from urllib.error import HTTPError, URLError

ROOT=Path(__file__).resolve().parents[1]
NAMES=[k+'-'+c for k in 'ABCDE' for c in ('White','Black')]
SCENE="Standing beside a sunlit library window, holding a closed green book with both hands, wearing a long ivory coat over a high-necked blue dress, gentle afternoon light, medium shot"
def show(**kw):
    print(json.dumps(kw,ensure_ascii=False),flush=True)
def load(p):
    return json.loads(p.read_bytes())
def check_weights(path):
    bad=[]
    items=load(ROOT/'models.json')
    for item in items:
        relative=item['path'].split('/',1)[1]
        f=path/relative
        if not f.is_file() or f.stat().st_size!=item['bytes']:
            bad.append(relative);continue
        h=hashlib.sha256()
        with f.open('rb') as fp:
            for block in iter(lambda:fp.read(4*1024**2),b''):h.update(block)
        if h.hexdigest()!=item['sha256']:bad.append(relative)
    show(status='verified' if not bad else 'different_or_missing',matched=len(items)-len(bad),total=len(items),files=bad)
    return 2 if bad else 0
class LocalOnly(urllib.request.HTTPRedirectHandler):
    def redirect_request(self,*args):return None
class Comfy:
    def __init__(self,addr):
        if not re.fullmatch(r'http://(?:127\.0\.0\.1|localhost):[0-9]{1,5}/?',addr):
            raise ValueError('Use the HTTP loopback URL of your ComfyUI instance.')
        self.url=addr.rstrip('/')
        self.web=urllib.request.build_opener(urllib.request.ProxyHandler({}),LocalOnly())
    def get(self,path,data=None):
        body=None if data is None else json.dumps(data,ensure_ascii=False).encode()
        req=urllib.request.Request(self.url+path,data=body,headers={'Content-Type':'application/json'})
        try:
            with self.web.open(req,timeout=45) as r:
                return json.load(r)
        except HTTPError as e:
            msg=e.read(1800).decode('utf-8','replace')
            raise RuntimeError('HTTP %s %s: %s'%(e.code,path,msg)) from None
    def queue(self,g):
        try:
            result=self.get('/prompt',{'prompt':g,'client_id':secrets.token_hex(16)})
        except (URLError,TimeoutError,OSError,ValueError) as e:
            raise RuntimeError('Submission unconfirmed. Inspect /queue and /history before retrying. '+str(e)) from None
        if not result.get('prompt_id'):raise RuntimeError('No prompt_id. Inspect /queue and /history first.')
        return str(result['prompt_id'])
    def follow(self,pid,seconds):
        if not re.fullmatch('[a-zA-Z0-9_-]{1,100}',pid):raise ValueError('Invalid prompt_id')
        deadline=time.monotonic()+seconds
        while True:
            res=self.get('/history/'+pid).get(pid)
            if res:
                status=res.get('status',{})
                if status.get('status_str')=='error':
                    show(status='execution_error',prompt_id=pid);return 2
                pics=[]
                for output in res.get('outputs',{}).values():
                    for img in output.get('images',[]):
                        if img.get('type')=='output' and img.get('filename'):
                            pic={key:img.get(key,'') for key in ['filename','subfolder','type']}
                            pic['url']=self.url+'/view?'+urllib.parse.urlencode(pic)
                            pics.append(pic)
                if pics:
                    show(status='saved',prompt_id=pid,images=pics);return 0
                if status.get('completed'):
                    show(status='finished_no_image',prompt_id=pid);return 2
            if time.monotonic()>=deadline:
                show(status='unconfirmed',prompt_id=pid);return 3
            time.sleep(2)

def graph(name,schema,scene=None,seed=None):
    g=load(ROOT/'api'/(name+'.json'))
    missed=[];replaced=0
    for node in g.values():
        cls=node['class_type']
        if cls not in schema:
            missed.append(cls);continue
        definition=schema[cls]['input']
        for k,v in list(node['inputs'].items()):
            if k in ('unet_name','clip_name','lora_name','vae_name'):
                opt=definition['required'][k]
                choices=opt[0] if isinstance(opt[0],list) else (opt[1].get('options',[]) if len(opt)>1 and isinstance(opt[1],dict) else [])
                table={s.replace('\\','/'):s for s in choices if isinstance(s,str)}
                item=v.replace('\\','/')
                if item in table:node['inputs'][k]=table[item]
                else:missed.append(item)
            if k in ('seed','noise_seed') and seed is not None:node['inputs'][k]=seed
            if k=='text' and SCENE in v and scene is not None:
                node['inputs'][k]=v.replace(SCENE,scene,1);replaced+=1
    if missed:raise ValueError('Missing nodes or models: '+', '.join(dict.fromkeys(missed)))
    if scene is not None and replaced!=1:raise ValueError('Scene placeholder changed. Check your API source file.')
    return g
def main():
    if hasattr(sys.stdout,'reconfigure'):sys.stdout.reconfigure(encoding='utf-8')
    p=argparse.ArgumentParser(description=__doc__)
    p.add_argument('--url',default='http://127.0.0.1:8188')
    p.add_argument('--wait',type=int,default=0,help='Seconds to wait for a job, without resubmitting')
    group=p.add_mutually_exclusive_group(required=True)
    group.add_argument('--verify',metavar='MODELS_FOLDER',type=Path)
    group.add_argument('--check',action='store_true')
    group.add_argument('--submit',choices=NAMES)
    group.add_argument('--status',metavar='PROMPT_ID')
    p.add_argument('--scene')
    p.add_argument('--seed',type=int)
    args=p.parse_args()
    if args.verify:return check_weights(args.verify)
    if args.seed is not None and not 0<=args.seed<=2**48-1:p.error('seed out of range')
    if args.wait<0:p.error('--wait must be nonnegative')
    c=Comfy(args.url)
    if args.status:return c.follow(args.status,args.wait)
    info=c.get('/object_info')
    if args.check:
        ready,issues=[],{}
        for name in NAMES:
            try:
                graph(name,info)
            except (KeyError,IndexError,TypeError,AttributeError,ValueError,OSError) as exc:
                issues[name]=type(exc).__name__+': '+str(exc)
            else:
                ready.append(name)
        if issues:
            show(status='incomplete',workflows=ready,issues=issues,checked=len(NAMES))
            return 2
        show(status='ready',workflows=NAMES);return 0
    if not args.scene or not args.scene.strip():p.error('--submit needs a nonempty --scene')
    seed=args.seed if args.seed is not None else secrets.randbelow(2**48)
    g=graph(args.submit,info,args.scene.strip(),seed)
    pid=c.queue(g)
    show(status='queued',prompt_id=pid,workflow=args.submit,seed=seed)
    return c.follow(pid,args.wait) if args.wait else 0
if __name__=='__main__':
    try:sys.exit(main())
    except (OSError,ValueError,RuntimeError,KeyError) as e:
        show(status='error',message=str(e));sys.exit(2)

