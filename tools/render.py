"""Generate audio sprites from FluidR3 with libfluidsynth3, numpy and FFmpeg."""
from ctypes import CDLL,c_void_p,c_double,c_float
import numpy as np,subprocess as sp,sys,json
lib=CDLL('libfluidsynth.so.3')
lib.new_fluid_settings.restype=lib.new_fluid_synth.restype=c_void_p
cfg=c_void_p(lib.new_fluid_settings())
for k in ['reverb','chorus']:lib.fluid_settings_setint(cfg,('synth.'+k+'.active').encode(),0)
s=c_void_p(lib.new_fluid_synth(cfg))
assert lib.fluid_synth_sfload(s,sys.argv[1].encode(),1)>=0
def read(n):
 a=(c_float*n)()
 lib.fluid_synth_write_float(s,n,a,0,1,(c_float*n)(),0,1)
 return np.ctypeslib.as_array(a)
out={}
for name,program,first,last,d in [
 ('piano',0,36,96,4),('drums',0,0,0,2.4),('xylo',13,60,96,1.8),
 ('guitar',25,39,81,3),('violin',40,54,93,4),('harp',46,48,90,3),
 ('bass',33,27,57,3),('uke',24,60,84,1.6),('trumpet',56,54,81,3),
 ('flute',73,60,90,3),('sax',65,51,81,3),('pluck',45,54,93,2)]:
 ch=9 if name=='drums' else 0
 lib.fluid_synth_program_change(s,ch,program)
 keys=[36,38,42,45,48,50,49,51,46] if ch else list(range(first,last+1,3))
 parts=[]
 for velocity in (61,104):
  for key in keys:
   lib.fluid_synth_all_sounds_off(s,-1)
   read(4096)
   lib.fluid_synth_noteon(s,ch,key,velocity)
   a=read(round(d*44100)).copy()
   lib.fluid_synth_noteoff(s,ch,key)
   a[-8820:]*=np.linspace(1,0,8820)
   if name=='uke':a*=np.exp(np.linspace(0,-3,len(a)))
   peak=max(abs(a))
   assert peak>0.00001,(name,key,peak)
   parts.append(a*(.43 if velocity<80 else .85)/peak)
 out[name]=[keys,d]
 sp.run(['ffmpeg','-loglevel','error','-y','-f','f32le','-ar','44100','-ac','1','-i','-','-b:a','112k','audio/'+name+'.mp3'],input=np.concatenate(parts).tobytes(),check=True)
 print(name,flush=True)
open('src/samples.js','w').write('export const samples='+json.dumps(out)+'\n')
