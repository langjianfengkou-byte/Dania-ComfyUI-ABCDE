"""Build native 0.4 canvas JSON. All original node ids and API link directions are preserved."""
import json,uuid,copy
from pathlib import Path
base=Path(__file__).resolve().parent
source=base/'source' if (base/'api').exists() else base
package=source.parent
def read(p):return json.loads(p.read_bytes())
info=read(source/'node_info.json')
def save(p,x):p.write_bytes((json.dumps(x,ensure_ascii=False,indent=2)+'\n').encode())
prim={'INT','FLOAT','COMBO','STRING','BOOLEAN'}
colors=[('#213750','#182637','#557fa7'),('#493451','#33253b','#a57caf'),('#205042','#193a34','#48a492'),('#4a3c25','#342b20','#bb904c'),('#333e62','#222d45','#758eca'),('#364742','#21312d','#75a796')]
ab=[
('01   底模与编码',410,[(4,'Anima  ·  扩散模型',150),(9,'Qwen  ·  文本编码器',168),(13,'图像解码器  /  VAE',102),(5,'起始画布  ·  1024 × 1536',154)]),
('02   角色与画风',444,[(51,'达妮娅  ·  角色',156),(52,'风格  01',150),(53,'风格  02',150),(54,'风格  03',150),(55,'风格  04',150)]),
('03   编辑画面',582,[(900,'从这里开始',175),(6,'正向提示词  ·  修改场景描述',376),(7,'负向提示词',317)]),
('04   初采样',326,[(201,'采样方法',100),(202,'噪声调度',155),(3,'初采样  ·  第一处种子',274),(8,'VAE 解码',91)]),
('05   放大与增强',436,[(20,'放大至 1280 × 1920',164),(21,'VAE 分块编码',164),(100,'画面增强',148),(101,'质量增强',148),(102,'细节增强',148)]),
('06   精修与出图',438,[(22,'二次采样  ·  第二处种子',303),(23,'VAE 分块解码',171),(17,'保存到 output / Dania',425)])]
cg=[
('01   底模与编码',404,[(120,'Anima  ·  扩散模型',150),(121,'Qwen  ·  文本编码器',168),(122,'图像解码器  /  VAE',100),(259,'起始画布  ·  832 × 1152',155),(175,'潜空间放大  ·  1.31×',138)]),
('02   角色与画风',446,[(187,'皮肤纹理',152),(188,'达妮娅  ·  角色',152),(300,'鸣潮实机画风',139),(301,'肌理与光照',152)]),
('03   编辑画面',604,[(900,'从这里开始',176),(2,'正向提示词  ·  修改场景描述',406),(3,'负向提示词',301)]),
('04   采样设置',333,[(126,'提示词引导',160),(124,'随机种子',119),(123,'采样方法',94),(125,'噪声调度',152),(128,'高级采样',185)]),
('05   解码与出图',500,[(127,'VAE 解码',99),(27,'保存到 output / Dania',717)])]
def convert(label,g):
 a=label[0] in 'AB'
 groups=[];nodes=[];edges=[];x=20;queue=[];by_id={}
 route=dict(A='Aesthetic',B='Base',C='3D',D='柔光 CG',E='动画光影')[label[0]]
 person='白娅' if 'White' in label else '黑娅'
 heading=label[0]+' 线  /  '+route+'    ·    '+person
 note=heading+'\n\n替换正向词中「Standing beside」至「medium shot」这一段，保留其余角色和画风词。按 Ctrl + Enter 运行。'+('\n换构图时可把两处种子改为同一个新整数。' if a else '\n换构图时可修改右侧的随机种子。')
 for col,(title,width,rows)in enumerate(ab if a else cg):
  bg=colors[col];y=98
  for nodeid,name,height in rows:
   nid=str(nodeid)
   if nid not in g and nodeid==301:continue
   typ=g[nid]['class_type'] if nodeid!=900 else 'Note'
   node=dict(id=nodeid,type=typ,pos=[x+18,y],size=[width,height],flags={},order=len(nodes),mode=0,inputs=[],outputs=[],title=name,properties={},widgets_values=[],color=bg[0],bgcolor=bg[1])
   if typ=='Note':
    node['widgets_values']=[note]
    node['color']='#52432b';node['bgcolor']='#382e20'
   else:
    t=info[typ];v=g[nid]['inputs']
    node['properties']={'Node name for S&R':typ}
    for key,kind in t['required']+t['optional']:
     if key not in v:continue
     if kind in prim:
      assert not isinstance(v[key],list)
      node['widgets_values'].append(v[key])
      if key in ['seed','noise_seed']:node['widgets_values'].append('fixed')
     else:
      source_id,port=v[key]
      in_id=len(node['inputs']);queue.append([int(source_id),port,nodeid,in_id,kind])
      node['inputs'].append(dict(name=key,type=kind,link=len(queue)))
    node['outputs']=[dict(name=k,type=t0,links=[],slot_index=idx) for idx,(k,t0)in enumerate(zip(t['outnames'],t['output']))]
   nodes.append(node);by_id[nodeid]=node
   y+=height+65
  groups.append(dict(id=col+1,title=title,bounding=[x,0,width+36,y-39],color=bg[2],font_size=23,flags={}))
  x+=width+76
 for i,e in enumerate(queue,1):
  u,j,v,k,t=e
  out=by_id[u]['outputs'][j]
  assert out['type']==t and by_id[v]['inputs'][k]['type']==t
  out['links'].append(i);edges.append([i,*e])
 for obj in nodes:
  for op in obj['outputs']:
   if not op['links']:op['links']=None
 assert set(by_id)=={int(k) for k in g}|{900}
 return dict(id=str(uuid.uuid5(uuid.NAMESPACE_URL,'dania-comfyui-v1/'+label)),revision=0,last_node_id=max(by_id),last_link_id=len(edges),nodes=nodes,links=edges,groups=groups,config={},extra={'ds':{'scale':0.56,'offset':[16,45]}},version=0.4)
if __name__=='__main__':
 files=sorted((package/'api').glob('*.json'))
 assert len(files)==10
 (package/'workflows').mkdir(exist_ok=True)
 for f in files:
  w=convert(f.stem,read(f));save(package/'workflows'/f.name,w);print(f.stem,len(w['links']))

