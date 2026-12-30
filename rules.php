<?php
/* Erstellt: 30.12.2026 | Letzte Änderung: 30.12.2026 */
function initialBoard() {
    return ['b'=>'RNBQKBNRPPPPPPPP'.str_repeat('.',32).'pppppppprnbqkbnr',
            'turn'=>'w','rights'=>'KQkq','ep'=>-1,'half'=>0];
}
function squareIndex($s) { return ord($s[0])-97 + 8*((int)$s[1]-1); }
function otherSide($side) { return $side === 'w' ? 'b' : 'w'; }
function ownerOf($p) { return $p === '.' ? '' : ($p === strtoupper($p) ? 'w' : 'b'); }

function reaches($b,$i,$j) {
    $dx=$j%8-$i%8;
    $dy=intdiv($j,8)-intdiv($i,8);
    $x=abs($dx);
    $y=abs($dy);
    if (!$x && !$y) return false;
    switch (strtolower($b[$i])) {
        case 'p': return $x===1 && $dy===($b[$i]==='P'?1:-1);
        case 'n': return $x*$y===2;
        case 'k': return max($x,$y)===1;
        case 'b': if ($x!==$y) return false; break;
        case 'r': if ($x && $y) return false; break;
        case 'q': if ($x && $y && $x!==$y) return false; break;
        default: return false;
    }
    $step=($dx<=>0)+8*($dy<=>0);
    for ($k=$i+$step;$k!==$j;$k+=$step) if ($b[$k]!=='.') return false;
    return true;
}
function threatened($b,$j,$side) {
    for ($i=0;$i<64;$i++) {
        if (ownerOf($b[$i])===otherSide($side) && reaches($b,$i,$j)) return true;
    }
    return false;
}
function legalPosition($pos,$i,$j,$promo='') {
    $b=$pos['b'];
    $side=$pos['turn'];
    $piece=$b[$i];
    $type=strtolower($piece);
    $white=$side==='w';
    $king=$white?'K':'k';
    $target=$b[$j];
    if (ownerOf($piece)!==$side || ownerOf($target)===$side || strtolower($target)==='k') return null;
    $promotes=$type==='p' && ($j<8 || $j>=56);
    if ($promotes ? !in_array($promo,['q','r','b','n'],true) : $promo!=='') return null;
    $ep=-1;
    if ($type==='p') {
        $step=$white?8:-8;
        if ($j===$i+2*$step && intdiv($i,8)===($white?1:6) && $target==='.' && $b[$i+$step]==='.') {
            $ep=$i+$step;
        } elseif (reaches($b,$i,$j)) {
            if ($target==='.') {
                if ($pos['ep']!==$j || $b[$j-$step]!==($white?'p':'P')) return null;
                $b[$j-$step]='.';
            }
        } elseif ($j!==$i+$step || $target!=='.') return null;
    } elseif ($type==='k' && abs($i-$j)===2) {
        $short=$j>$i;
        $dir=$short?1:-1;
        $rook=$i+($short?3:-4);
        $right=$short?'K':'Q';
        if ($i!==($white?4:60) || strpos($pos['rights'],$white?$right:strtolower($right))===false
            || $b[$rook]!==($white?'R':'r') || $target!=='.' || $b[$i+$dir]!=='.'
            || (!$short && $b[$i-3]!=='.') || threatened($b,$i,$side) || threatened($b,$i+$dir,$side)) return null;
        $b[$i+$dir]=$b[$rook];
        $b[$rook]='.';
    } elseif (!reaches($b,$i,$j)) return null;
    $b[$i]='.';
    $b[$j]=$promotes?($white?strtoupper($promo):$promo):$piece;
    if (threatened($b,strpos($b,$king),$side)) return null;
    foreach ([0=>'Q',7=>'K',56=>'q',63=>'k',4=>'KQ',60=>'kq'] as $sq=>$rights) {
        if ($sq===$i || $sq===$j) $pos['rights']=str_replace(str_split($rights),'',$pos['rights']);
    }
    $pos['turn']=otherSide($side);
    $pos['half']=$type==='p'||$target!=='.'?0:$pos['half']+1;
    $pos['b']=$b;
    $pos['ep']=$ep;
    return $pos;
}
function positionKey($p) {
    $ep=$p['ep'];
    $file=-1;
    if ($ep>=0) {
        $from=$ep+($p['turn']==='w'?-8:8);
        foreach ([$from-1,$from+1] as $i) {
            if (strtolower($p['b'][$i])==='p' && legalPosition($p,$i,$ep)) $file=$ep;
        }
    }
    return $p['b'].$p['turn'].$p['rights'].$file;
}
function boardFinished($p,$repetitions) {
    $b=$p['b'];
    $rest=str_replace(['.','k'],'',strtolower($b));
    if ($p['half']>=100 || $repetitions>=3 || $rest==='' || $rest==='n') return true;
    if (trim($rest,'b')==='') {
        $colors=[];
        for ($i=0;$i<64;$i++) if (strtolower($b[$i])==='b') $colors[($i+intdiv($i,8))%2]=true;
        if (count($colors)===1) return true;
    }
    for ($i=0;$i<64;$i++) {
        if (ownerOf($b[$i])!==$p['turn']) continue;
        for ($j=0;$j<64;$j++) {
            $promo=strtolower($b[$i])==='p' && ($j<8 || $j>=56)?'q':'';
            if (legalPosition($p,$i,$j,$promo)) return false;
        }
    }
    return true;
}
