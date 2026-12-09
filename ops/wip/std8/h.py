QS=[]
_st={'t':1,'i':1,'l':''}
def S(t=None,i=None,l=None):
    if t is not None: _st['t']=t
    if i is not None: _st['i']=i
    if l is not None: _st['l']=l
def _add(src,q,c,w1,w2,w3,e='',l=None):
    QS.append((_st['t'],_st['i'],l or _st['l'],src,q,c,w1,w2,w3,e))
def q(*a,**k): _add('lesson',*a,**k)
def b(*a,**k): _add('bookback',*a,l='புத்தக வினாக்கள்',**k)
def k(*a,**k): _add('kural',*a,l='திருக்குறள்',**k)
