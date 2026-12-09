QS=[]
_cur={'t':1,'i':1,'l':''}
def S(t,i): _cur['t']=t; _cur['i']=i
def L(l): _cur['l']=l
def _add(src,l,q,a,w1,w2,w3,e=''):
    QS.append((_cur['t'],_cur['i'],l,src,q,a,w1,w2,w3,e))
def Q(q,a,w1,w2,w3,e=''): _add('lesson',_cur['l'],q,a,w1,w2,w3,e)
def B(q,a,w1,w2,w3,e=''): _add('bookback','புத்தக வினாக்கள்',q,a,w1,w2,w3,e)
def K(q,a,w1,w2,w3,e=''): _add('kural','திருக்குறள்',q,a,w1,w2,w3,e)
