<?php
/* Erstellt: 30.12.2026 | Letzte Änderung: 30.12.2026 */
ini_set('display_errors','0');
header('Content-Type: application/json; charset=utf-8');
header('Cache-Control: no-store');
function failRequest($code,$error) {
    http_response_code($code);
    exit(json_encode(['error'=>$error]));
}
if ($_SERVER['REQUEST_METHOD']!=='POST' || ($_SERVER['HTTP_X_WEB_CHESS']??'')!=='1'
    || ($_SERVER['HTTP_SEC_FETCH_SITE']??'same-origin')!=='same-origin') failRequest(403,'request');
$input=json_decode(file_get_contents('php://input',false,null,0,49152),true);
if (!is_array($input) || !is_string($input['token']??null) || !preg_match('/^[a-f0-9]{64}$/D',$input['token'])) failRequest(400,'request');
require __DIR__.'/rules.php';
$config=(require __DIR__.'/config.php')['online'];
$me=hash('sha256',$input['token']);
$action=$input['action']??'poll';
$dir=__DIR__.'/data';
if (!is_dir($dir) && !@mkdir($dir,0700) && !is_dir($dir)) failRequest(503,'storage');
$lock=fopen($dir.'/chess.lock','c');
if (!$lock || !flock($lock,LOCK_EX)) failRequest(503,'storage');
$file=$dir.'/chess.php';
$prefix="<?php exit; ?>\n";
$db=is_file($file)?json_decode(substr(file_get_contents($file),strlen($prefix)),true):['people'=>[],'offers'=>[],'games'=>[]];
if (!isset($db['games'],$db['offers'],$db['people'])) failRequest(503,'storage');
$now=(int)round(microtime(true)*1000);
$ttl=$config['inactiveSeconds']*1000;
$delay=max(0,(int)($config['botAfterSeconds']??120))*1000;
function expiredOffer($offer,$now) {
    return isset($offer['deadline']) && $offer['deadline']<=$now;
}
$people=&$db['people'];
$offers=&$db['offers'];
$games=&$db['games'];
foreach ($people as $key=>$at) if ($now-$at>$config['presenceSeconds']*1000) unset($people[$key]);
if (!isset($people[$me]) && count($people)>=300) failRequest(429,'busy');
$people[$me]=$now;
$own=null;
$room=null;
foreach ($offers as $id=>$item) {
    if ($now-$item['seen']>$ttl) unset($offers[$id]);
    elseif ($item['key']===$me) {
        $own=$id;
        $offers[$id]['seen']=$now;
    }
}
foreach ($games as $id=>$item) {
    if ($now-$item['seen']>$ttl) unset($games[$id]);
    elseif (in_array($me,$item['keys'],true) && !in_array($me,$item['left'],true)) $room=$id;
}
function updateChat(&$g,$side,$input,$now,$config) {
    $g['chat']=$g['chat']??['id'=>bin2hex(random_bytes(12)),'messages'=>[],'seq'=>0,'call'=>null];
    $chat=&$g['chat'];
    $call=&$chat['call'];
    if ($call && !$call['accepted'] && $now-$call['at']>45000) $call=null;
    if (($input['action']??'')!=='chat') return;
    if ($g['left']) failRequest(409,'changed');
    $cmd=$input['cmd']??'';
    $g['seen']=$now;
    if ($cmd==='openText') {
        if (!$call) $chat['textOpen']=['id'=>bin2hex(random_bytes(6)),'from'=>$side];
        return;
    }
    if ($cmd==='text') {
        $text=$input['text']??null;
        if (!is_string($text) || !preg_match('/^[^\x00-\x1F\x7F]{1,500}$/uD',$text) || trim($text)==='') failRequest(400,'message');
        if ($now-($chat['last'][$side]??0)<300) failRequest(429,'slow');
        $chat['last'][$side]=$now;
        $chat['messages'][]=['n'=>++$chat['seq'],'from'=>$side,'text'=>trim($text),'at'=>$now];
        $chat['messages']=array_slice($chat['messages'],-max(1,min(100,$config['chatHistory']??50)));
        return;
    }
    if ($cmd==='invite') {
        if ($call || !in_array($input['kind']??null,['voice','video'],true)) failRequest(409,'changed');
        $call=['id'=>bin2hex(random_bytes(12)),'kind'=>$input['kind'],'from'=>$side,'accepted'=>false,'at'=>$now];
        return;
    }
    if (!$call || ($input['call']??'')!==$call['id']) failRequest(409,'changed');
    if ($cmd==='hangup') $call=null;
    elseif ($cmd==='answerCall' && $side!==$call['from'] && !$call['accepted']) $call['accepted']=true;
    elseif ($cmd==='signal' && $call['accepted']) {
        $type=$call['from']===$side?'offer':'answer';
        $sdp=$input['sdp']??'';
        if (!is_string($sdp) || strlen($sdp)>32000 || strpos($sdp,'v=0')!==0 || isset($call[$type]) || !empty($call['live'])
            || ($type==='answer' && !isset($call['offer']))) failRequest(400,'signal');
        $call[$type]=$sdp;
    } elseif ($cmd==='connected' && isset($call['answer'])) {
        unset($call['offer'],$call['answer']);
        $call['live']=true;
    } else failRequest(409,'changed');
}
function newGameState($keys,$names,$base,$inc,$now) {
    $pos=initialBoard();
    return compact('keys','names','base','inc','pos')+[
        'time'=>['w'=>$base*1000,'b'=>$base*1000],'at'=>$now,'seen'=>$now,'moves'=>[],
        'counts'=>[positionKey($pos)=>1],'end'=>null,'loser'=>null,'draw'=>null,'left'=>[],
        'rematch'=>null,'declined'=>false];
}
function tickGame(&$g,$now) {
    if ($g['end']) return;
    $s=$g['pos']['turn'];
    $elapsed=max(0,$now-$g['at']);
    $g['at']=$now;
    if (!$g['base']) $g['time'][$s]+=$elapsed;
    else {
        $g['time'][$s]=max(0,$g['time'][$s]-$elapsed);
        if (!$g['time'][$s]) {
            $g['end']='timeout';
            $g['loser']=$s;
        }
    }
}
if ($action==='create' || $action==='join') {
    if ($room || $own) failRequest(409,'changed');
    $name=$input['name']??'';
    if (!is_string($name) || !preg_match('/^[\p{L}\p{M}\p{N} ._-]{1,20}$/uD',$name) || trim($name)==='') failRequest(400,'name');
    $name=trim($name);
    $match=null;
    if ($action==='create') {
        $base=$input['base']??null;
        $inc=$input['inc']??null;
        $color=$input['color']??null;
        if (!is_int($base)||$base<0||$base>86459||!is_int($inc)||$inc<0||$inc>3600||(!$base&&$inc)
            || !in_array($color,['w','b','any'],true)) failRequest(400,'request');
        foreach ($offers as $id=>$o) {
            if (!expiredOffer($o,$now) && isset($people[$o['key']]) && $base===$o['base'] && $inc===$o['inc']
                && ($color==='any'||$o['color']==='any'||$o['color']!==$color)) { $match=$id; break; }
        }
        if (!$match) {
            if (count($offers)>=300) failRequest(429,'busy');
            $own=bin2hex(random_bytes(12));
            $offers[$own]=compact('name','base','inc','color')+['key'=>$me,'seen'=>$now,'deadline'=>$delay?$now+$delay:null];
        }
    } else {
        $match=$input['id']??'';
        $color='any';
        if (!is_string($match)||!isset($offers[$match],$people[$offers[$match]['key']])||expiredOffer($offers[$match],$now)) failRequest(409,'changed');
    }
    if ($match) {
        $o=$offers[$match];
        $first=$o['color']==='any'?($color==='any'?(random_int(0,1)?'w':'b'):otherSide($color)):$o['color'];
        $second=otherSide($first);
        $room=bin2hex(random_bytes(12));
        $games[$room]=newGameState([$first=>$o['key'],$second=>$me],[$first=>$o['name'],$second=>$name],
            $o['base'],$o['inc'],$now);
        unset($offers[$match]);
    }
} elseif ($action==='cancel') {
    if (!$own || $own!==($input['id']??'')) failRequest(409,'changed');
    unset($offers[$own]);
    $own=null;
} elseif ($action!=='poll' && (!$room || ($input['id']??null)!==$room)) failRequest(409,'changed');
$out=null;
if ($room) {
    $g=&$games[$room];
    $side=array_search($me,$g['keys'],true);
    tickGame($g,$now);
    if (isset($g['chat']) && !isset($people[$g['keys'][otherSide($side)]])) $g['chat']['call']=null;
    updateChat($g,$side,$input,$now,$config);
    if (!$g['end']) {
        $g['seen']=$now;
        if ($action==='move') {
            $uci=$input['move']??'';
            if ($side!==$g['pos']['turn'] || count($g['moves'])!==($input['ply']??null)
                || !is_string($uci) || !preg_match('/^[a-h][1-8][a-h][1-8][qrbn]?$/D',$uci)) failRequest(409,'changed');
            $p=legalPosition($g['pos'],squareIndex($uci),squareIndex(substr($uci,2)),$uci[4]??'');
            if (!$p) failRequest(422,'illegal');
            $g['pos']=$p;
            $g['moves'][]=$uci;
            $g['time'][$side]+=$g['inc']*1000;
            if ($g['draw']!==$side) $g['draw']=null;
            $key=positionKey($p);
            if (!$p['half']) $g['counts']=[];
            $n=$g['counts'][$key]=($g['counts'][$key]??0)+1;
            if (boardFinished($p,$n)) $g['end']='board';
        } elseif ($action==='resign') {
            $g['end']='resignation';
            $g['loser']=$side;
        } elseif ($action==='draw' && !$g['draw']) $g['draw']=$side;
        elseif ($action==='accept' && $g['draw']===otherSide($side)) $g['end']='agreement';
        elseif ($action==='decline' && $g['draw']===otherSide($side)) $g['draw']=null;
        elseif (!in_array($action,['poll','join','create','chat'],true)) failRequest(409,'changed');
    }
    if ($action==='rematch' || $action==='cancelRematch') {
        if (!$g['end'] || $g['left']) failRequest(409,'changed');
        $offer=$g['rematch']??null;
        $g['seen']=$now;
        if ($action==='cancelRematch') {
            $g['declined']=$offer!==null && $offer!==$side;
            $g['rematch']=null;
        } elseif ($offer===otherSide($side)) {
            $keys=['w'=>$g['keys']['b'],'b'=>$g['keys']['w']];
            $names=['w'=>$g['names']['b'],'b'=>$g['names']['w']];
            $next=newGameState($keys,$names,$g['base'],$g['inc'],$now);
            $next['chat']=$g['chat'];
            foreach ($next['chat']['messages'] as &$msg) $msg['from']=otherSide($msg['from']);
            unset($msg,$next['chat']['last']);
            unset($next['chat']['textOpen']);
            if ($next['chat']['call']) $next['chat']['call']['from']=otherSide($next['chat']['call']['from']);
            unset($games[$room]);
            $room=bin2hex(random_bytes(12));
            $games[$room]=$next;
            $g=&$games[$room];
            $side=otherSide($side);
        } elseif (empty($input['accept'])) {
            $g['declined']=false;
            $g['rematch']=$side;
        }
    }
    if ($action==='leave' && $g['end']) {
        $g['rematch']=null;
        $g['chat']['call']=null;
        $g['left'][]=$me;
        if (count($g['left'])===2) unset($games[$room]);
    } else {
        $out=array_intersect_key($g,array_flip(['names','base','inc','time','moves','end','loser','draw','rematch','declined']));
        $out['chat']=array_intersect_key($g['chat'],array_flip(['id','messages','call','textOpen']));
        $out+=['side'=>$side,'left'=>!empty($g['left']),'id'=>$room,'connected'=>isset($people[$g['keys'][otherSide($side)]])];
    }
}
$bot=null;
$remaining=null;
if ($own && isset($offers[$own]['deadline'])) {
    $o=$offers[$own];
    $remaining=max(0,$o['deadline']-$now);
    if ($action==='poll' && !$room && !$remaining) {
        $bot=['id'=>$own,'base'=>$o['base'],'inc'=>$o['inc'],
            'side'=>$o['color']==='any'?(random_int(0,1)?'w':'b'):$o['color']];
        unset($offers[$own]);
        $own=$remaining=null;
    }
}
$list=[];
foreach ($offers as $id=>$o) if (!expiredOffer($o,$now) && isset($people[$o['key']])) {
    $list[]=['id'=>$id]+array_intersect_key($o,array_flip(['name','color','base','inc']));
}
$tmp=$dir.'/pending.php';
$bytes=$prefix.json_encode($db,JSON_THROW_ON_ERROR);
if (file_put_contents($tmp,$bytes)!==strlen($bytes) || !rename($tmp,$file)) failRequest(503,'storage');
flock($lock,LOCK_UN);
echo json_encode(['online'=>count($people),'offers'=>$list,'own'=>$own,'game'=>$out,'bot'=>$bot,'remaining'=>$remaining]);
