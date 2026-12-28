// Bidirectional Kruti Dev 010 (Remington) <-> Unicode Devanagari helper.
// Used for authentic Hindi court/exam key hints and in-browser Remington typing
// without requiring any external Kruti Dev .ttf font on the student's device.

const KD_TO_UNI_PAIRS=[
 // Multi-character sequences first (order matters)
 ['vkS','औ'],['vks','ओ'],['vk','आ'],['bZ','ई'],[',s','ऐ'],
 ['{k','क्ष'],['=k','त्र'],['\'k','श'],['"k','ष'],['[k','ख'],['?k','घ'],['.k','ण'],['Fk','थ'],['/k','ध'],['Hk','भ'],['¥k','ञ'],['³k','ङ'],
 ['M+','ड़'],['<+','ढ़'],['Q+','फ़'],['t+','ज़'],['d+','क़'],['[+','ख़'],['x+','ग़'],
 ['ks','ो'],['kS','ौ'],['Ø','क्र'],['ç','प्र'],['æ','द्र'],['K','ज्ञ'],['J','श्र'],
 ['Ùk','त्त'],['í','द्ध'],['n~','द्'],['¼','ह्'],
 // Half consonants (uppercase Remington keys)
 ['D','क्'],['[','ख्'],['X','ग्'],['?','घ्'],['P','च्'],['T','ज्'],['R','त्'],['F','थ्'],['/','ध्'],['U','न्'],['I','प्'],['C','ब्'],['H','भ्'],['E','म्'],[':','य्'],['Y','ल्'],['O','व्'],['\'','श्'],['"','ष्'],['L','स्'],['.','ण्'],['{','क्ष्'],['=','त्र्'],
 // Full consonants & vowels
 ['v','अ'],['b','इ'],['m','उ'],['Å','ऊ'],[',','ए'],['Í','ऋ'],
 ['d','क'],['x','ग'],['³','ङ'],['p','च'],['N','छ'],['t','ज'],['>','झ'],['¥','ञ'],
 ['V','ट'],['B','ठ'],['M','ड'],['<','ढ'],
 ['r','त'],['n','द'],['u','न'],
 ['i','प'],['Q','फ'],['c','ब'],['e','म'],
 [';','य'],['j','र'],['y','ल'],['o','व'],
 ['l','स'],['g','ह'],
 // Matras & modifiers
 ['k','ा'],['h','ी'],['q','ु'],['w','ू'],['`','ृ'],['s','े'],['S','ै'],
 ['a','ं'],['¡','ँ'],['W','ँ'],['%','ः'],['~','्'],
 // Purna viram & comma
 ['A','।'],[']',',']
]

const UNI_TO_KD_PAIRS=[
 // Special conjuncts & nukta
 ['क्ष','{k'],['त्र','=k'],['ज्ञ','K'],['श्र','J'],['क्र','Ø'],['प्र','ç'],['द्र','æ'],['त्त','Ùk'],['द्ध','í'],
 ['ड़','M+'],['ढ़','<+'],['फ़','Q+'],['ज़','t+'],['क़','d+'],['ख़','[+'],['ग़','x+'],
 // Independent vowels
 ['औ','vkS'],['ओ','vks'],['आ','vk'],['ई','bZ'],['ऐ',',s'],['अ','v'],['इ','b'],['उ','m'],['ऊ','Å'],['ए',','],['ऋ','Í'],
 // Half consonants (consonant + halant)
 ['क्ष्','{'],['त्र्','='],['क्','D'],['ख्','['],['ग्','X'],['घ्','?'],['च्','P'],['ज्','T'],['त्','R'],['थ्','F'],['ध्','/'],['न्','U'],['प्','I'],['ब्','C'],['भ्','H'],['म्','E'],['य्',':'],['ल्','Y'],['व्','O'],['श्','\''],['ष्','"'],['स्','L'],['ण्','.'],['ह्','¼'],['द्','n~'],
 // Full consonants
 ['ख','[k'],['घ','?k'],['ण','.k'],['थ','Fk'],['ध','/k'],['भ','Hk'],['श','\'k'],['ष','"k'],['ञ','¥'],['ङ','³'],
 ['क','d'],['ग','x'],['च','p'],['छ','N'],['ज','t'],['झ','>'],
 ['ट','V'],['ठ','B'],['ड','M'],['ढ','<'],
 ['त','r'],['द','n'],['न','u'],
 ['प','i'],['फ','Q'],['ब','c'],['म','e'],
 ['य',';'],['र','j'],['ल','y'],['व','o'],
 ['स','l'],['ह','g'],
 // Matras & signs
 ['ौ','kS'],['ो','ks'],['ा','k'],['ी','h'],['ु','q'],['ू','w'],['ृ','`'],['े','s'],['ै','S'],
 ['ं','a'],['ँ','¡'],['ः','%'],['्','~'],
 // Purna viram & ASCII comma (so ',' remains unambiguously 'ए')
 ['।','A'],[',',']']
]

const MATRA_CHARS='ािीुूृेैोौंँः'

export function krutiToUnicode(input){
 if(!input)return ''
 let s=String(input)
 // Protect standalone 'f' (chhoti i matra) markers before conversion by turning f+cluster into marker
 // First convert raw tokens except 'f' and 'Z'
 let out=''
 for(let i=0;i<s.length;){
  const ch=s[i]
  if(ch==='f'||ch==='Z'){out+=ch;i++;continue}
  // Keep ASCII digits/punctuation intact when used with digits or as literal punctuation
  const prev=s[i-1]||'',next=s[i+1]||''
  if((ch===','||ch===':'||ch==='/'||ch==='.')&&(prev===''||/\d/.test(prev)||/\d/.test(next)||(ch===':'&&(next===''||/\s/.test(next))))){
   out+=ch;i++;continue
  }
  let matched=false
  for(const [kd,uni] of KD_TO_UNI_PAIRS){
   if(s.startsWith(kd,i)){
    out+=uni
    i+=kd.length
    matched=true
    break
   }
  }
  if(!matched){out+=ch;i++}
 }
 // Reorder chhoti i ('f') to AFTER the consonant cluster (half consonants + base consonant)
 out=out.replace(/f((?:[\u0915-\u0939]\u094D)*[\u0915-\u0939]\u093C?)/g,'$1ि')
 // Any remaining 'f' at end of word / incomplete typing stays visible as 'ि'
 out=out.replace(/f/g,'ि')
 // Reorder reph ('Z') to BEFORE the preceding consonant cluster (skipping trailing matras/signs)
 out=out.replace(/((?:[\u0915-\u0939]\u094D)*[\u0915-\u0939]\u093C?[\u093E-\u094C\u0901-\u0903]*)Z/g,'र्$1')
 // Any remaining 'Z' stays as 'र्'
 out=out.replace(/Z/g,'र्')
 return out
}

export function unicodeToKruti(input){
 if(!input)return ''
 let s=String(input)
 // 1. Move chhoti i (ि) BEFORE its consonant cluster as sentinel \u0001
 s=s.replace(/((?:[\u0915-\u0939]\u094D)*[\u0915-\u0939]\u093C?)\u093F/g,'\u0001$1')
 // 2. Move reph (र् before consonant) to AFTER the consonant cluster + matras as sentinel \u0002
 s=s.replace(/\u0930\u094D((?:[\u0915-\u0939]\u094D)*[\u0915-\u0939]\u093C?[\u093E-\u094C\u0901-\u0903]*)/g,'$1\u0002')
 // 3. Map remaining Unicode sequences to Kruti Dev keys
 let out=''
 for(let i=0;i<s.length;){
  const ch=s[i]
  if(ch==='\u0001'){out+='f';i++;continue}
  if(ch==='\u0002'){out+='Z';i++;continue}
  if(ch===','&&/\d/.test(s[i-1]||'')&&/\d/.test(s[i+1]||'')){out+=',';i++;continue}
  let matched=false
  for(const [uni,kd] of UNI_TO_KD_PAIRS){
   if(s.startsWith(uni,i)){
    out+=kd
    i+=uni.length
    matched=true
    break
   }
  }
  if(!matched){out+=ch;i++}
 }
 return out
}

// Keep reference exported for verification/testing
export const isHindiMatra=c=>MATRA_CHARS.includes(c)
